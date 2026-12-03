"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { useAuth } from "@/lib/auth/auth-context";
import { getMyStores } from "@/lib/services/stores-service";
import { getStoreBookingsOverview } from "@/lib/services/bookings-service";
import { getStoreMembers } from "@/lib/services/store-members-service";
import { fetchStorePositions } from "@/lib/services/store-positions-service";
import { getStoreDailySchedule } from "@/lib/services/employee-schedules-service";
import { readAcceptedStorePosition } from "@/lib/services/invite-metadata";
import {
  getRoleDefinition,
  positionFlagsToPermissions,
  type PermissionId,
} from "@/lib/constants/store-roles";
import {
  mapOverviewToStoreAppointment,
  toDateKey,
} from "@/lib/utils/employee-bookings-mapper";
import type { StoreAppointment } from "@/app/(pages)/store/store-scheduling/_components/store-appointment-card";
import { EmployeeProfileCard } from "./employee-profile-card";
import { EmployeeMetricsCards } from "./employee-metrics-cards";
import { EmployeeScheduleCard } from "./employee-schedule-card";
import { EmployeeShortcuts } from "./employee-shortcuts";

interface EmployeeDashboardBodyProps {
  storeId: string;
}

export function EmployeeDashboardBody({ storeId }: EmployeeDashboardBodyProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryPosition = searchParams.get("positionTitle");
  const { user } = useAuth();
  const employeeDisplayName = user?.name ?? "Funcionário";

  const [positionTitle, setPositionTitle] = useState<string>(
    queryPosition ?? "Funcionário"
  );
  const [permissions, setPermissions] = useState<PermissionId[]>([
    "manage_appointments",
    "access_chats",
  ]);
  const [isOnShift, setIsOnShift] = useState<boolean>(true);
  const [shiftLabel, setShiftLabel] = useState<string>("Sem escala hoje");
  const [todayAppointments, setTodayAppointments] = useState<
    StoreAppointment[]
  >([]);

  useEffect(() => {
    let isMounted = true;
    const todayStr = toDateKey(new Date());

    const cachedPosition = readAcceptedStorePosition(storeId);

    void Promise.allSettled([
      getMyStores(),
      getStoreBookingsOverview(storeId, todayStr),
      getStoreMembers(storeId),
      fetchStorePositions(storeId),
      getStoreDailySchedule(storeId, todayStr),
    ]).then(([storesRes, overviewRes, membersRes, positionsRes, dailyRes]) => {
      if (!isMounted) return;

      const members =
        membersRes.status === "fulfilled" ? membersRes.value : [];
      const positions =
        positionsRes.status === "fulfilled" ? positionsRes.value : [];
      const myMember = user?.id
        ? members.find((m) => m.providerId === user.id || m.id === user.id)
        : undefined;
      const customPos = myMember?.positionId
        ? positions.find((p) => p.id === myMember.positionId)
        : undefined;

      const dailyEmployees =
        dailyRes.status === "fulfilled" ? dailyRes.value?.employees ?? [] : [];
      const myDailySchedule = dailyEmployees.find(
        (emp) =>
          emp.isCurrentUser ||
          (user?.id && emp.employeeId === user.id) ||
          emp.name.toLowerCase() === employeeDisplayName.toLowerCase()
      );

      if (myDailySchedule) {
        if (myDailySchedule.isDayOff) {
          setIsOnShift(false);
          setShiftLabel("Folga hoje");
        } else {
          setIsOnShift(true);
          const hours =
            myDailySchedule.formattedHours?.trim() ||
            (myDailySchedule.startTime && myDailySchedule.endTime
              ? `${myDailySchedule.startTime.slice(0, 5)} – ${myDailySchedule.endTime.slice(0, 5)}`
              : "Turno definido");
          setShiftLabel(hours);
        }
      }

      const foundStore =
        storesRes.status === "fulfilled"
          ? storesRes.value.find((s) => s.storeId === storeId)
          : undefined;

      if (customPos) {
        setPositionTitle(customPos.title);
        setPermissions(positionFlagsToPermissions(customPos));
      } else if (foundStore?.positionTitle) {
        setPositionTitle(foundStore.positionTitle);
        const hasFlagPerms =
          foundStore.canManageBookings !== undefined ||
          foundStore.canAccessChats !== undefined ||
          foundStore.canManageStoreSettings !== undefined ||
          foundStore.canViewReports !== undefined;
        setPermissions(
          hasFlagPerms
            ? positionFlagsToPermissions(foundStore)
            : getRoleDefinition(foundStore.role).permissions
        );
      } else if (foundStore) {
        const roleDef = getRoleDefinition(foundStore.role);
        setPositionTitle(
          myDailySchedule?.positionTitle?.trim() ||
            queryPosition ||
            cachedPosition.positionTitle ||
            roleDef.title
        );
        const cachedPerms = cachedPosition.positionPermissions?.filter(
          (p): p is PermissionId =>
            p === "manage_appointments" ||
            p === "access_chats" ||
            p === "access_reports" ||
            p === "store_settings"
        );
        setPermissions(
          cachedPerms && cachedPerms.length > 0
            ? cachedPerms
            : roleDef.permissions
        );
      }

      if (overviewRes.status === "fulfilled") {
        const mapped = (overviewRes.value.bookings ?? []).map(
          mapOverviewToStoreAppointment
        );
        const lowerName = employeeDisplayName.toLowerCase();
        const mine = mapped.filter(
          (a) =>
            a.employeeName.toLowerCase().includes(lowerName) ||
            lowerName.includes(a.employeeName.toLowerCase())
        );
        setTodayAppointments(mine.length > 0 ? mine : mapped);
      }
    });

    return () => {
      isMounted = false;
    };
  }, [storeId, queryPosition, employeeDisplayName, user?.id]);

  return (
    <div className="relative flex flex-1 flex-col bg-muted pb-20">
      {/* Botão de voltar flutuante — padrão Agilis */}
      <button
        type="button"
        onClick={() => router.push("/stores")}
        aria-label="Voltar para Lojas"
        className="absolute left-4 top-4 z-20 flex h-9 w-9 items-center justify-center rounded-lg text-foreground transition-colors hover:bg-card cursor-pointer"
      >
        <ArrowLeft size={20} />
      </button>

      {/* Conteúdo principal */}
      <main className="mx-auto flex w-full max-w-[705px] flex-col gap-6 px-4 pt-14 pb-8 sm:px-6 sm:py-8 lg:px-8">
        {/* 1. Cabeçalho da tela */}
        <div>
          <h1 className="text-[28px] font-bold text-foreground leading-tight">
            Perfil do Funcionário
          </h1>
          <p className="mt-1 text-[15px] text-muted-foreground">
            Acompanhe a jornada, a escala e os atendimentos do dia
          </p>
        </div>

        {/* 2. Card de perfil */}
        <EmployeeProfileCard
          employeeName={employeeDisplayName}
          positionTitle={positionTitle}
          isOnShift={isOnShift}
          shiftLabel={shiftLabel}
        />

        {/* 3. Cards de métricas */}
        <EmployeeMetricsCards appointments={todayAppointments} />

        {/* 4. Escala + Agenda de Hoje */}
        <EmployeeScheduleCard
          appointments={todayAppointments}
          storeId={storeId}
        />

        {/* 5. Atalhos */}
        <EmployeeShortcuts storeId={storeId} permissions={permissions} />
      </main>
    </div>
  );
}
