import Link from "next/link";
import { LegalHeader } from "@/components/legal/legal-header/legal-header";
import { LegalNotice } from "@/components/legal/legal-notice";
import { LegalSection } from "@/components/legal/legal-section";

export function TermsContent() {
  return (
    <main className="flex flex-1 flex-col gap-6 bg-muted p-4 lg:gap-8 lg:p-6">
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-6">
        <LegalHeader
          kind="terms"
          title="Termos de Uso"
          version="1.0.0"
          updatedAt="29 de novembro de 2026"
        />

        <LegalNotice text="o Agilis é um projeto acadêmico (Trabalho de Conclusão de Curso) em fase de demonstração. Nesta fase, os cadastros, CPFs, CNPJs, lojas e serviços são fictícios ou de teste, criados pelos próprios desenvolvedores, nenhum pagamento real é processado e nenhum serviço real é prestado. Quando o projeto se tornar um serviço real, estes Termos serão atualizados." />

        <div className="space-y-6 rounded-xl border border-border bg-card p-5 shadow-xs lg:p-8">
          <LegalSection
            id="aceitacao"
            number="1"
            title="Aceitação dos Termos"
          >
            <p>
              Ao criar uma conta ou usar o site{" "}
              <a
                href="https://agilisservices.vercel.app/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-primary hover:underline"
              >
                https://agilisservices.vercel.app/
              </a>{" "}
              (a &ldquo;Plataforma&rdquo;), você declara que leu e concorda com
              estes Termos de Uso e com a nossa{" "}
              <Link
                href="/privacy"
                className="font-medium text-primary hover:underline"
              >
                Política de Privacidade
              </Link>
              . Se não concordar, não utilize a Plataforma.
            </p>
            <p>
              A Plataforma é operada por Caio Moraes de Abreu, Guilherme Freire
              Cardoso da Silva, Victor Felipe Paixão Santos, Leonardo Bressan
              Spinelli Pires e Felipe Santos Barboza, estudantes do curso de
              Técnico em Desenvolvimento de Sistemas da Etec de Guarulhos
              (&ldquo;nós&rdquo; ou &ldquo;Agilis&rdquo;). Somos um marketplace
              de serviços: conectamos usuários que oferecem serviços a usuários
              que querem contratá-los.
            </p>
          </LegalSection>

          <LegalSection id="definicoes" number="2" title="Definições">
            <ul className="list-disc space-y-2 pl-5">
              <li>
                <strong className="text-foreground">Usuário:</strong> qualquer
                pessoa que cria uma conta na Plataforma.
              </li>
              <li>
                <strong className="text-foreground">Contratante:</strong>{" "}
                Usuário que contrata um serviço oferecido na Plataforma.
              </li>
              <li>
                <strong className="text-foreground">Prestador:</strong> Usuário
                que cria uma Loja e oferece serviços por meio dela.
              </li>
              <li>
                <strong className="text-foreground">Loja:</strong> página do
                Prestador na Plataforma, vinculada a um CNPJ, onde os serviços
                são anunciados.
              </li>
              <li>
                <strong className="text-foreground">Serviço:</strong> atividade
                oferecida pelo Prestador e contratada pelo Contratante.
              </li>
              <li>
                <strong className="text-foreground">Pedido:</strong> contratação
                de um Serviço concluída pela Plataforma.
              </li>
            </ul>
          </LegalSection>

          <LegalSection
            id="cadastro"
            number="3"
            title="Cadastro e conta do Usuário"
          >
            <p>
              Para usar a Plataforma, você precisa criar uma conta, ter 18 anos
              completos e informar um CPF válido. Os Contratantes são pessoas
              físicas; as Lojas são mantidas por pessoas jurídicas (CNPJ). O
              cadastro pode ser feito com e-mail e senha, com confirmação por
              código enviado ao e-mail, ou com a sua conta Google. O CPF serve
              para identificar você, prevenir fraudes e permitir a emissão de
              documentos fiscais quando necessário.
            </p>
            <p>Ao se cadastrar, você se compromete a:</p>
            <ul className="list-disc space-y-2 pl-5">
              <li>
                fornecer dados verdadeiros, completos e atualizados, e usar
                apenas o seu próprio CPF;
              </li>
              <li>manter uma única conta, que é pessoal e intransferível;</li>
              <li>
                guardar sua senha em sigilo e nos avisar imediatamente em caso
                de acesso indevido;
              </li>
              <li>
                responder por toda atividade realizada com as suas credenciais.
              </li>
            </ul>
            <p>
              Podemos pedir documentos adicionais para confirmar sua identidade
              e bloquear contas com dados incorretos ou suspeitos.
            </p>
          </LegalSection>

          <LegalSection
            id="criacao-loja"
            number="4"
            title="Criação de Loja pelo Prestador"
          >
            <p>
              Para oferecer serviços, o Usuário deve criar uma Loja informando
              um CNPJ válido e ativo. Quem cria a Loja declara ser sócio,
              administrador ou ter poderes para representar a empresa.
            </p>
            <p>O Prestador é o único responsável por:</p>
            <ul className="list-disc space-y-2 pl-5">
              <li>
                a veracidade das descrições, preços, prazos e condições dos
                Serviços anunciados;
              </li>
              <li>
                ter as licenças, registros e habilitações exigidos para a
                atividade (como registro em conselho profissional, quando
                houver);
              </li>
              <li>
                cumprir as obrigações fiscais e tributárias, inclusive a emissão
                de nota fiscal ao Contratante;
              </li>
              <li>
                cumprir a legislação de defesa do consumidor, como fornecedor do
                Serviço;
              </li>
              <li>
                executar o Serviço contratado e prestar atendimento e suporte ao
                Contratante.
              </li>
            </ul>
            <p>
              Podemos recusar, suspender ou remover Lojas e anúncios que violem
              estes Termos ou a lei.
            </p>
          </LegalSection>

          <LegalSection
            id="contratacao"
            number="5"
            title="Contratação de serviços e papel da Plataforma"
          >
            <p>
              O Contratante escolhe o Serviço, confirma o Pedido e realiza o
              pagamento pela Plataforma. O contrato de prestação do Serviço é
              firmado diretamente entre o Contratante e o Prestador.
            </p>
            <p>
              A Plataforma atua como intermediadora: oferece o ambiente para
              anúncio, contratação, pagamento e comunicação. Não somos parte do
              contrato entre Contratante e Prestador e não executamos os
              Serviços. Isso não afasta as responsabilidades que a lei atribui à
              Plataforma.
            </p>
            <p>
              Recomendamos que toda a comunicação e todo pagamento relacionados
              ao Pedido ocorram dentro da Plataforma, para que possamos oferecer
              suporte e mediar eventuais conflitos. Cada Pedido tem um chat
              entre Contratante e Prestador, que fica disponível enquanto o
              serviço estiver agendado, até a sua conclusão. Para iniciar um
              agendamento, o Contratante precisa ter um endereço cadastrado no
              perfil. Nos serviços com valor a combinar, a negociação do valor é
              feita dentro da Plataforma.
            </p>
          </LegalSection>

          <LegalSection
            id="pagamentos"
            number="6"
            title="Preços, pagamentos e taxas"
          >
            <p>
              Os preços dos Serviços são definidos pelos Prestadores, em reais,
              podem ser fixos, por hora ou a combinar com o Contratante, e devem
              incluir todos os tributos e custos aplicáveis.
            </p>
            <p>
              A Plataforma cobra do Prestador uma comissão de 10% sobre o valor
              de cada Pedido concluído (no futuro, poderemos cobrar também uma
              mensalidade das Lojas, com aviso prévio). Esse valor é descontado
              do repasse ao Prestador e informado de forma clara antes da
              publicação da Loja.
            </p>
            <p>
              Os pagamentos são processados pelo Mercado Pago. Não armazenamos o
              número completo do seu cartão. Cupons promocionais seguem as
              regras de validade e de uso informadas em cada cupom. O repasse ao
              Prestador ocorre em até 7 dias após a conclusão do Serviço.
            </p>
            <p>
              Podemos reter ou estornar valores em caso de fraude, contestação
              de pagamento (chargeback) ou disputa em andamento.
            </p>
          </LegalSection>

          <LegalSection
            id="cancelamento"
            number="7"
            title="Cancelamento, arrependimento e reembolso"
          >
            <p>
              <strong className="text-foreground">
                Direito de arrependimento.
              </strong>{" "}
              Quando o Contratante é consumidor (contrata como destinatário
              final) e o Pedido é feito pela internet, ele pode desistir em até
              7 dias corridos a contar da contratação do Serviço, conforme o art.
              49 do Código de Defesa do Consumidor. O reembolso é integral, pelo
              mesmo meio de pagamento, em até 10 dias úteis após a solicitação.
            </p>
            <p>
              <strong className="text-foreground">Outros cancelamentos.</strong>{" "}
              Fora do prazo de arrependimento, o cancelamento segue a política
              informada na Loja do Prestador, que deve ser clara antes da
              contratação.
            </p>
            <p>
              <strong className="text-foreground">Descumprimento.</strong> Se o
              Prestador não executar o Serviço ou o executar em desacordo com o
              anunciado, o Contratante pode pedir reembolso ou nova execução,
              nos termos da lei. Em caso de atraso, o Contratante pode
              declará-lo pela Plataforma, o Prestador pode responder, e as
              partes podem reagendar ou cancelar o Pedido, com reembolso quando
              cabível.
            </p>
            <p>
              <strong className="text-foreground">Como solicitar.</strong> Pelo
              canal de suporte{" "}
              <a
                href="mailto:servicesagilis@gmail.com"
                className="font-medium text-primary hover:underline"
              >
                servicesagilis@gmail.com
              </a>
              . Se Contratante e Prestador não chegarem a um acordo, a
              Plataforma poderá mediar a disputa, mediante pedido pelo e-mail{" "}
              <a
                href="mailto:servicesagilis@gmail.com"
                className="font-medium text-primary hover:underline"
              >
                servicesagilis@gmail.com
              </a>
              .
            </p>
          </LegalSection>

          <LegalSection
            id="condutas-proibidas"
            number="8"
            title="Condutas proibidas"
          >
            <p>É proibido usar a Plataforma para:</p>
            <ul className="list-disc space-y-2 pl-5">
              <li>
                informar dados falsos ou usar CPF ou CNPJ de terceiros sem
                autorização;
              </li>
              <li>
                praticar fraude, golpe, lavagem de dinheiro ou qualquer ato
                ilegal;
              </li>
              <li>
                anunciar serviços ilegais, que exijam habilitação que o
                Prestador não possui, ou que violem direitos de terceiros;
              </li>
              <li>
                publicar conteúdo ofensivo, discriminatório, difamatório,
                violento ou sexualmente explícito;
              </li>
              <li>
                manipular avaliações, criar contas falsas ou combinar
                avaliações;
              </li>
              <li>assediar, ameaçar ou enganar outros Usuários;</li>
              <li>
                copiar dados da Plataforma por meios automatizados (robôs,
                scraping) sem autorização;
              </li>
              <li>
                tentar invadir, sobrecarregar ou comprometer a segurança do site
                ou das contas de outros Usuários;
              </li>
              <li>
                combinar pagamentos fora da Plataforma para evitar as taxas
                devidas.
              </li>
            </ul>
          </LegalSection>

          <LegalSection
            id="avaliacoes"
            number="9"
            title="Avaliações e conteúdo dos usuários"
          >
            <p>
              Textos, fotos, logotipos, avaliações e demais conteúdos que você
              publica são de sua responsabilidade. As avaliações só podem ser
              feitas por Contratantes depois da conclusão do serviço e devem
              refletir uma experiência real.
            </p>
            <p>
              Você mantém a titularidade do que publica, mas nos autoriza, de
              forma gratuita e não exclusiva, a armazenar, exibir e reproduzir
              esse conteúdo na Plataforma para operar e divulgar o serviço.
            </p>
            <p>
              Podemos remover conteúdo que viole estes Termos ou a lei. Para
              denunciar conteúdo ilícito ou que viole seus direitos, escreva para{" "}
              <a
                href="mailto:servicesagilis@gmail.com"
                className="font-medium text-primary hover:underline"
              >
                servicesagilis@gmail.com
              </a>{" "}
              indicando o link do conteúdo e o motivo.
            </p>
          </LegalSection>

          <LegalSection
            id="propriedade-intelectual"
            number="10"
            title="Propriedade intelectual"
          >
            <p>
              A marca, o nome, o layout, o código, os textos e o banco de dados
              da Plataforma pertencem aos desenvolvedores do Agilis ou a seus
              licenciantes e são protegidos pela legislação de propriedade
              intelectual. Você não pode copiá-los, modificá-los, distribuí-los
              ou usá-los para fins comerciais sem nossa autorização por escrito.
            </p>
            <p>
              Os conteúdos e marcas dos Prestadores continuam sendo de seus
              respectivos titulares.
            </p>
          </LegalSection>

          <LegalSection
            id="responsabilidade"
            number="11"
            title="Limitação de responsabilidade"
          >
            <p>
              Fazemos o possível para manter a Plataforma disponível e segura,
              mas ela pode ficar indisponível por manutenção, falhas técnicas ou
              eventos fora do nosso controle.
            </p>
            <p>Nos limites permitidos pela lei, a Plataforma não responde:</p>
            <ul className="list-disc space-y-2 pl-5">
              <li>
                pela qualidade, prazo, resultado ou legalidade dos Serviços
                prestados pelos Prestadores;
              </li>
              <li>
                por informações, anúncios e conteúdos publicados pelos Usuários;
              </li>
              <li>
                por danos causados pelo uso indevido da conta, como o
                compartilhamento de senha;
              </li>
              <li>
                por sites e serviços de terceiros acessados a partir da
                Plataforma.
              </li>
            </ul>
            <p>
              O Prestador deve manter a Plataforma livre de reclamações, custos
              e indenizações decorrentes de seus anúncios e Serviços.
            </p>
            <p>
              Nada nestes Termos exclui ou limita direitos que a lei,
              especialmente o Código de Defesa do Consumidor, garante ao
              Contratante.
            </p>
          </LegalSection>

          <LegalSection
            id="suspensao"
            number="12"
            title="Suspensão e encerramento de contas"
          >
            <p>
              Você pode encerrar sua conta a qualquer momento, depois de concluir
              ou cancelar os Pedidos em andamento, pelo próprio site ou pelo
              suporte.
            </p>
            <p>
              Podemos suspender ou encerrar contas e Lojas que violem estes
              Termos, envolvam fraude ou risco a outros Usuários, ou por ordem
              de autoridade competente. Sempre que possível, avisaremos o motivo
              e daremos a chance de você se manifestar.
            </p>
            <p>
              Após o encerramento, alguns dados são mantidos pelo prazo exigido
              por lei, conforme a{" "}
              <Link
                href="/privacy"
                className="font-medium text-primary hover:underline"
              >
                Política de Privacidade
              </Link>
              .
            </p>
          </LegalSection>

          <LegalSection
            id="privacidade"
            number="13"
            title="Privacidade e proteção de dados"
          >
            <p>
              Tratamos seus dados pessoais, incluindo CPF e dados da Loja, de
              acordo com a Lei Geral de Proteção de Dados (Lei 13.709/2018). Os
              detalhes de quais dados coletamos, para quê e quais são os seus
              direitos estão na nossa{" "}
              <Link
                href="/privacy"
                className="font-medium text-primary hover:underline"
              >
                Política de Privacidade
              </Link>
              .
            </p>
          </LegalSection>

          <LegalSection
            id="alteracoes-foro"
            number="14"
            title="Alterações, lei aplicável, foro e contato"
          >
            <p>
              Podemos atualizar estes Termos. Quando houver mudança relevante,
              avisaremos por e-mail ou por aviso no site. Continuar usando a
              Plataforma depois do aviso significa que você aceita a nova versão.
            </p>
            <p>
              Estes Termos são regidos pela lei brasileira. Fica eleito o foro
              da comarca de Guarulhos/SP para resolver conflitos, ressalvado o
              direito do consumidor de propor ação no foro do seu domicílio.
            </p>
            <p>
              Dúvidas sobre estes Termos:{" "}
              <a
                href="mailto:servicesagilis@gmail.com"
                className="font-medium text-primary hover:underline"
              >
                servicesagilis@gmail.com
              </a>
              .
            </p>
            <p className="pt-2 text-xs text-muted-foreground/80">
              Versão 1.0.0. Última atualização: 29 de novembro de 2026.
            </p>
          </LegalSection>
        </div>
      </div>
    </main>
  );
}
