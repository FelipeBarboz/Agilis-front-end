"use client";

import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { RescheduleServiceCard } from "./reschedule-service-card";
import { RescheduleDateTimePicker } from "./reschedule-datetime-picker";
import { RescheduleReasonField } from "./reschedule-reason-field";
import { ReschedulePolicyNotice } from "./reschedule-policy-notice";
import { RescheduleActions } from "./reschedule-actions";
import { RescheduleSuccess } from "./reschedule-success";
import {
  getBookingById,
  getBookingDetail,
  createBooking,
  cancelBooking,
  type BookingDetailDTO,
} from "@/lib/services/bookings-service";
import { mapBookingDetailToHistoryEntry } from "@/lib/utils/booking-detail-mapper";
import { bookingLoadError, visibleBooking } from "@/lib/utils/booking-access";
import { rescheduleWarning } from "@/lib/booking/reschedule-outcome";
import { useAuth } from "@/lib/auth/auth-context";
import type { HistoryEntry } from "@/types/history";
import { Button } from "@/components/ui/button";
import { AlertCircle, Loader2 } from "lucide-react";

export function RescheduleForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, supabaseUser } = useAuth();
  const currentUserId = user?.id ?? supabaseUser?.id ?? "";

  const id = searchParams.get("id");

  const [booking, setBooking] = useState<BookingDetailDTO | null>(null);
  const [entry, setEntry] = useState<HistoryEntry | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(Boolean(id));

  const [selectedDate, setSelectedDate] = useState<Date>(
    () => new Date(Date.now() + 86400000)
  );
  const [selectedTime, setSelectedTime] = useState<string>("14:00");
  const [reason, setReason] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [warningMessage, setWarningMessage] = useState<string | null>(null);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  useEffect(() => {
    let isCancelled = false;

    if (!id) {
      setIsLoading(false);
      return;
    }

    async function loadBookingData() {
      setIsLoading(true);
      try {
        // /detail autoriza; o endpoint simples só é lido depois disso.
        const detail = await getBookingDetail(id!);
        const allowed = visibleBooking({ detail });
        if (!isCancelled && allowed) {
          setEntry(mapBookingDetailToHistoryEntry(allowed));
          try {
            const simple = await getBookingById(id!);
            if (!isCancelled && simple) setBooking(simple);
          } catch {
            // Mantém os dados autorizados do detalhe.
          }
        }
      } catch (err) {
        console.warn("[Reschedule] Agendamento indisponível ou sem acesso:", err);
      } finally {
        if (!isCancelled) {
          setIsLoading(false);
        }
      }
    }

    void loadBookingData();

    return () => {
      isCancelled = true;
    };
  }, [id]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (isSubmitting) return;
    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const [hours, minutes] = selectedTime.split(":").map(Number);
      const scheduledDate = new Date(selectedDate);
      scheduledDate.setHours(hours ?? 0, minutes ?? 0, 0, 0);
      const scheduledAt = scheduledDate.toISOString();

      const clientId = booking?.clientId ?? currentUserId ?? "";
      const serviceId = booking?.serviceId ?? "";

      if (!serviceId) {
        setErrorMessage(
          "Não foi possível identificar o serviço para reagendamento."
        );
        setIsSubmitting(false);
        return;
      }

      // Cria o novo agendamento com o novo horário
      await createBooking({
        clientId,
        serviceId,
        scheduledAt,
        notes: reason.trim()
          ? `Reagendamento: ${reason.trim()}`
          : "Reagendamento de serviço",
      });

      // Cancela o agendamento anterior; se falhar, avisa em vez de esconder.
      let cancelFailed = false;
      if (id) {
        try {
          await cancelBooking(id);
        } catch (err) {
          cancelFailed = true;
          console.warn("[Reschedule] Falha ao cancelar agendamento anterior:", err);
        }
      }
      setWarningMessage(rescheduleWarning(cancelFailed));
      setIsSuccess(true);
    } catch (err) {
      console.warn("[Reschedule] Erro ao processar reagendamento:", err);
      const msg =
        err instanceof Error
          ? err.message
          : "Não foi possível concluir o reagendamento.";
      setErrorMessage(msg);
    } finally {
      setIsSubmitting(false);
    }
  }

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card/50 p-12 text-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary mb-3" />
        <p className="text-sm font-semibold text-foreground">
          Carregando agendamento...
        </p>
        <p className="text-xs text-muted-foreground mt-0.5">
          Buscando detalhes do serviço
        </p>
      </div>
    );
  }

  if (!entry) {
    return (
      <div className="w-full max-w-2xl rounded-2xl border border-border bg-background p-8 text-center space-y-4">
        <AlertCircle className="mx-auto size-8 text-muted-foreground" />
        <p className="text-base font-semibold text-foreground">
          {bookingLoadError(false)}
        </p>
        <p className="text-sm text-muted-foreground">
          Selecione um agendamento válido no seu histórico para reagendar.
        </p>
        <Button
          type="button"
          onClick={() => router.push("/history")}
          className="rounded-xl cursor-pointer"
        >
          Voltar ao Histórico
        </Button>
      </div>
    );
  }

  if (isSuccess) {
    return (
      <div className="space-y-4">
        {warningMessage && (
          <div role="alert" className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-700">
            {warningMessage}
          </div>
        )}
        <RescheduleSuccess
          entry={entry}
          selectedDate={selectedDate}
          selectedTime={selectedTime}
          onBack={() => router.push("/history")}
        />
      </div>
    );
  }

  return (
    <div className="w-full max-w-2xl space-y-6">
      <RescheduleServiceCard entry={entry} />

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-border bg-background p-6 shadow-sm space-y-6"
      >
        <RescheduleDateTimePicker
          selectedDate={selectedDate}
          onSelectDate={setSelectedDate}
          selectedTime={selectedTime}
          onSelectTime={setSelectedTime}
          minDate={today}
        />

        <RescheduleReasonField value={reason} onChange={setReason} />

        <ReschedulePolicyNotice />

        {errorMessage && (
          <div className="rounded-xl border border-destructive/20 bg-destructive/10 p-3 text-xs text-destructive">
            {errorMessage}
          </div>
        )}

        <RescheduleActions isSubmitting={isSubmitting} />
      </form>
    </div>
  );
}
