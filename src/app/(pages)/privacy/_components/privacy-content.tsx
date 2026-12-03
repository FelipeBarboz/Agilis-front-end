import Link from "next/link";
import { LegalHeader } from "@/components/legal/legal-header/legal-header";
import { LegalNotice } from "@/components/legal/legal-notice";
import { LegalSection } from "@/components/legal/legal-section";
import { LegalDataTable } from "@/components/legal/legal-data-table/legal-data-table";

const COLLECTED_DATA_HEADERS = ["Categoria", "Dados", "Quando coletamos"];

const COLLECTED_DATA_ROWS: string[][] = [
  [
    "Cadastro",
    "Nome completo, CPF, e-mail, telefone, foto de perfil, endereços cadastrados (com preenchimento automático pelo CEP), senha (guardada de forma criptografada) ou dados básicos da conta Google, se você entrar com o Google",
    "Ao criar a conta",
  ],
  [
    "Loja (Prestador)",
    "Nome da loja e endereço personalizado (URL), nome da unidade, CNPJ, tipo de atendimento (no cliente, em local fixo ou ambos), raio de atendimento e cidades atendidas, descrição e logo da loja, horários de funcionamento e escala de funcionários. Em cada serviço: foto principal, até 5 fotos complementares, nome, categoria, descrição, tipo e valor do preço, pacotes opcionais, duração estimada e áreas de cobertura (cidade e UF)",
    "Ao criar e editar a Loja",
  ],
  [
    "Pedidos",
    "Serviços contratados, valores, data e horário do agendamento, endereço do cliente (quando o atendimento é no local do cliente), mensagens do chat do agendamento (disponível enquanto o serviço estiver agendado), negociações de valor, avaliações, favoritos, relatos de atraso, reagendamentos e cancelamentos",
    "Ao contratar e usar a Plataforma",
  ],
  [
    "Pagamento",
    "Status do pagamento e identificadores fornecidos pelo meio de pagamento. Não armazenamos o número completo do cartão",
    "Ao pagar ou receber repasses",
  ],
  [
    "Navegação",
    "Endereço IP, data e hora de acesso, navegador, dispositivo, páginas visitadas, cookies",
    "Automaticamente, ao acessar o site",
  ],
  [
    "Atendimento",
    "Mensagens e anexos enviados ao suporte",
    "Quando você nos contata",
  ],
];

const DATA_PURPOSE_HEADERS = ["Finalidade", "Base legal"];

const DATA_PURPOSE_ROWS: string[][] = [
  [
    "Criar e gerenciar sua conta e identificar você pelo CPF",
    "Execução de contrato",
  ],
  [
    "Publicar Lojas, intermediar Pedidos, processar pagamentos e repasses",
    "Execução de contrato",
  ],
  [
    "Enviar avisos sobre pedidos e responder ao suporte",
    "Execução de contrato",
  ],
  [
    "Prevenir fraudes e proteger a segurança da Plataforma",
    "Legítimo interesse",
  ],
  ["Guardar registros de acesso e dados fiscais", "Obrigação legal"],
  [
    "Defender direitos em processos judiciais, administrativos ou arbitrais",
    "Exercício regular de direitos",
  ],
  [
    "Mediar disputas e analisar denúncias de usuários",
    "Legítimo interesse e exercício regular de direitos",
  ],
  [
    "Manter o chat e as avaliações entre Contratante e Prestador",
    "Execução de contrato",
  ],
];

export function PrivacyContent() {
  return (
    <main className="flex flex-1 flex-col gap-6 bg-muted p-4 lg:gap-8 lg:p-6">
      <div className="mx-auto flex w-full max-w-4xl flex-col gap-6">
        <LegalHeader
          kind="privacy"
          title="Política de Privacidade"
          version="1.0.0"
          updatedAt="29 de novembro de 2026"
        />

        <LegalNotice text="o Agilis é um projeto acadêmico (Trabalho de Conclusão de Curso) em fase de demonstração. Nesta fase, todos os dados cadastrados são fictícios ou de teste, criados pelos próprios desenvolvedores. Pedimos que você não insira dados pessoais reais. Quando o projeto se tornar um serviço real, esta Política será atualizada." />

        <div className="space-y-6 rounded-xl border border-border bg-card p-5 shadow-xs lg:p-8">
          <LegalSection id="quem-somos" number="1" title="Quem somos">
            <p>
              Esta Política explica como os desenvolvedores do Agilis (Caio
              Moraes de Abreu, Guilherme Freire Cardoso da Silva, Victor Felipe
              Paixão Santos, Leonardo Bressan Spinelli Pires e Felipe Santos
              Barboza), estudantes do curso de Técnico em Desenvolvimento de
              Sistemas da Etec de Guarulhos (&ldquo;nós&rdquo;), tratam os dados
              pessoais de quem usa o site{" "}
              <a
                href="https://agilisservices.vercel.app/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-primary hover:underline"
              >
                https://agilisservices.vercel.app/
              </a>
              , em conformidade com a Lei Geral de Proteção de Dados (LGPD, Lei
              13.709/2018).
            </p>
            <p>
              Somos os controladores dos dados tratados pela Plataforma. Quando
              um Prestador recebe dados de um Contratante para executar um
              serviço, o Prestador também passa a ser responsável por esses
              dados e deve tratá-los conforme a lei.
            </p>
          </LegalSection>

          <LegalSection
            id="dados-coletados"
            number="2"
            title="Quais dados coletamos"
          >
            <LegalDataTable
              headers={COLLECTED_DATA_HEADERS}
              rows={COLLECTED_DATA_ROWS}
            />
          </LegalSection>

          <LegalSection
            id="finalidade"
            number="3"
            title="Para que usamos os dados"
          >
            <p>
              Usamos seus dados apenas para as finalidades abaixo, cada uma com
              uma base legal prevista no art. 7º da LGPD.
            </p>
            <LegalDataTable
              headers={DATA_PURPOSE_HEADERS}
              rows={DATA_PURPOSE_ROWS}
            />
            <p className="font-medium text-foreground">
              Não vendemos seus dados pessoais.
            </p>
          </LegalSection>

          <LegalSection
            id="compartilhamento"
            number="4"
            title="Com quem compartilhamos"
          >
            <p>Compartilhamos dados só quando necessário:</p>
            <ul className="list-disc space-y-2 pl-5">
              <li>
                <strong className="text-foreground">Outros Usuários:</strong> o
                Prestador recebe os dados do Contratante necessários para
                executar o Pedido (como nome e informações do serviço). O
                Contratante vê os dados públicos da Loja, como nome fantasia e
                CNPJ.
              </li>
              <li>
                <strong className="text-foreground">Meio de pagamento:</strong>{" "}
                Mercado Pago, para cobrar, estornar e repassar valores. Os dados
                de pagamento são tratados pelo Mercado Pago, conforme a política
                de privacidade dele.
              </li>
              <li>
                <strong className="text-foreground">
                  Fornecedores de tecnologia:
                </strong>{" "}
                empresas que prestam serviços de hospedagem, autenticação,
                e-mail e consulta de CEP (Vercel, na hospedagem do site; Render,
                na hospedagem da API; Supabase, no login e na sessão; Google, no
                login com a conta Google e nos e-mails de verificação; ViaCEP,
                no preenchimento do endereço a partir do CEP que você informa),
                que só podem usar os dados para nos atender.
              </li>
              <li>
                <strong className="text-foreground">Autoridades:</strong> quando
                a lei ou uma ordem judicial exigir.
              </li>
              <li>
                <strong className="text-foreground">
                  Reorganização da empresa:
                </strong>{" "}
                em caso de fusão, aquisição ou venda, com o mesmo nível de
                proteção.
              </li>
            </ul>
          </LegalSection>

          <LegalSection id="cookies" number="5" title="Cookies">
            <p>
              Cookies são pequenos arquivos que o site grava no seu navegador.
              Usamos apenas:
            </p>
            <ul className="list-disc space-y-2 pl-5">
              <li>
                <strong className="text-foreground">Essenciais:</strong> mantêm
                você logado (com o cookie de autenticação{" "}
                <code className="rounded bg-muted px-1.5 py-0.5 text-xs text-foreground">
                  sb-access-token
                </code>
                , protegido contra acesso por scripts, e os cookies de sessão do
                Supabase), guardam informações básicas do seu perfil (nome,
                e-mail, foto e tipo de conta) para carregar a tela mais rápido, e
                fazem o site funcionar. Não podem ser desativados.
              </li>
              <li>
                <strong className="text-foreground">
                  Desempenho e análise:
                </strong>{" "}
                não são usados no Agilis. Não usamos ferramentas de análise de
                uso, como o Google Analytics.
              </li>
              <li>
                <strong className="text-foreground">Marketing:</strong> não são
                usados no Agilis. Não usamos publicidade nem ferramentas como o
                Meta Pixel.
              </li>
            </ul>
            <p>
              Também usamos o armazenamento local do navegador (
              <code className="rounded bg-muted px-1.5 py-0.5 text-xs text-foreground">
                localStorage
              </code>
              ) apenas para preferências da interface, como o tema claro ou
              escuro, e para indicar se você tem uma loja ativa. Se passarmos a
              usar cookies que não sejam essenciais, pediremos o seu
              consentimento antes e atualizaremos esta Política. Você também
              pode bloquear ou apagar cookies nas configurações do navegador,
              mas algumas funções podem deixar de funcionar.
            </p>
          </LegalSection>

          <LegalSection
            id="retencao"
            number="6"
            title="Por quanto tempo guardamos os dados"
          >
            <p>
              Guardamos seus dados enquanto sua conta estiver ativa e, depois do
              encerramento, apenas pelo tempo necessário para cumprir a lei e
              nos defender em disputas:
            </p>
            <ul className="list-disc space-y-2 pl-5">
              <li>
                <strong className="text-foreground">
                  Registros de acesso ao site:
                </strong>{" "}
                6 meses, conforme o Marco Civil da Internet (Lei 12.965/2014).
              </li>
              <li>
                <strong className="text-foreground">
                  Dados de pedidos, pagamentos e notas fiscais:
                </strong>{" "}
                5 anos, para fins fiscais e contábeis.
              </li>
              <li>
                <strong className="text-foreground">
                  Demais dados do cadastro:
                </strong>{" "}
                5 anos após o encerramento, prazo para eventuais reclamações de
                consumidores e ações judiciais.
              </li>
            </ul>
            <p>
              As mensagens do chat ficam guardadas depois do fim do agendamento,
              pelo mesmo prazo de 5 anos, para eventual mediação e defesa de
              direitos. Os administradores do Agilis só acessam as conversas em
              caso de denúncia ou de pedido de mediação. Depois desses prazos,
              eliminamos ou anonimizamos os dados.
            </p>
          </LegalSection>

          <LegalSection id="seguranca" number="7" title="Segurança">
            <p>
              Protegemos seus dados com medidas como conexão criptografada
              (HTTPS), senhas guardadas de forma criptografada, controle de
              acesso restrito à equipe e backups.
            </p>
            <p>
              Nenhum sistema é totalmente imune a falhas. Se ocorrer um
              incidente que possa causar risco ou dano relevante, avisaremos
              você e a Autoridade Nacional de Proteção de Dados (ANPD), como
              determina a LGPD. Você também ajuda a manter sua conta segura
              usando uma senha forte e não a compartilhando.
            </p>
          </LegalSection>

          <LegalSection id="direitos" number="8" title="Seus direitos">
            <p>A LGPD garante que você pode, a qualquer momento, pedir:</p>
            <ul className="list-disc space-y-2 pl-5">
              <li>
                confirmação de que tratamos seus dados e acesso a eles;
              </li>
              <li>
                correção de dados incompletos, errados ou desatualizados;
              </li>
              <li>
                anonimização, bloqueio ou eliminação de dados desnecessários ou
                tratados fora da lei;
              </li>
              <li>portabilidade dos dados a outro fornecedor;</li>
              <li>
                eliminação dos dados tratados com base no seu consentimento;
              </li>
              <li>informação sobre com quem compartilhamos seus dados;</li>
              <li>
                informação sobre a possibilidade de não dar consentimento e suas
                consequências;
              </li>
              <li>revogação do consentimento;</li>
              <li>revisão de decisões tomadas apenas de forma automatizada.</li>
            </ul>
            <p>
              <strong className="text-foreground">Como pedir:</strong> corrija
              seus dados em Editar perfil e Endereços, dentro da conta, e faça
              os demais pedidos (como exclusão da conta e revogação de
              consentimento) pelo suporte da Plataforma (
              <Link
                href="/support"
                className="font-medium text-primary hover:underline"
              >
                /support
              </Link>
              ) ou por e-mail para{" "}
              <a
                href="mailto:servicesagilis@gmail.com"
                className="font-medium text-primary hover:underline"
              >
                servicesagilis@gmail.com
              </a>
              . Podemos pedir dados para confirmar sua identidade. Respondemos
              em até 15 dias. Alguns dados não podem ser eliminados na hora
              porque a lei obriga a guardá-los, e nesse caso explicaremos o
              motivo.
            </p>
            <p>
              Se achar que seus direitos não foram respeitados, você também pode
              reclamar à ANPD.
            </p>
          </LegalSection>

          <LegalSection
            id="criancas-adolescentes"
            number="9"
            title="Crianças e adolescentes"
          >
            <p>
              A Plataforma é destinada a maiores de 18 anos. Não coletamos dados
              de menores de propósito. Se identificarmos uma conta de menor,
              vamos encerrá-la e eliminar os dados, salvo se a lei exigir a
              guarda.
            </p>
          </LegalSection>

          <LegalSection
            id="transferencia-internacional"
            number="10"
            title="Transferência internacional de dados"
          >
            <p>
              Nossos fornecedores (Vercel, Render, Supabase, Mercado Pago e
              Google) podem tratar ou armazenar dados em servidores fora do
              Brasil, conforme a região escolhida na configuração de cada
              serviço. Nesses casos, só transferimos dados para países ou
              empresas que garantam proteção compatível com a LGPD, por meio de
              cláusulas contratuais ou outros mecanismos previstos no art. 33 da
              lei.
            </p>
          </LegalSection>

          <LegalSection
            id="encarregado-contato"
            number="11"
            title="Encarregado e contato"
          >
            <p>
              O encarregado pelo tratamento de dados pessoais (DPO) é Felipe
              Santos Barboza, que atende pelo e-mail{" "}
              <a
                href="mailto:servicesagilis@gmail.com"
                className="font-medium text-primary hover:underline"
              >
                servicesagilis@gmail.com
              </a>
              . Use esse canal para exercer seus direitos ou tirar dúvidas sobre
              esta Política.
            </p>
            <p>
              Você também pode contatar a Autoridade Nacional de Proteção de
              Dados (ANPD) em{" "}
              <a
                href="https://www.gov.br/anpd"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-primary hover:underline"
              >
                gov.br/anpd
              </a>
              .
            </p>
          </LegalSection>

          <LegalSection
            id="alteracoes"
            number="12"
            title="Alterações desta Política"
          >
            <p>
              Podemos atualizar esta Política para refletir mudanças na lei ou
              na Plataforma. Quando a mudança for relevante, avisaremos por
              e-mail ou por aviso no site.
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
