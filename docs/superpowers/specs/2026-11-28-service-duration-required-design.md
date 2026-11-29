# Duração obrigatória na criação de serviço

## Intenção

Evitar o erro `The duration must be greater than zero.` ao criar um serviço. A opção de duração `A combinar / Personalizada` era convertida em `0` minutos e enviada ao backend, que exige `durationMinutes > 0`.

## Decisão

Remover a opção de duração personalizada e exigir uma duração selecionada antes do envio. O tipo de preço `A combinar` permanece disponível.

## Abordagens consideradas

1. **Adicionar campo de minutos personalizado**: atenderia a opção, mas foi rejeitado pelo usuário por manter uma duração indefinida no fluxo.
2. **Remover a opção personalizada e validar a duração**: escolhida. Elimina o valor `0` na origem e evita uma chamada inválida à API.
3. **Fallback automático para 60 minutos**: rejeitado porque alteraria a estimativa informada pelo prestador sem consentimento.

## Mudanças

- `service-pricing-card.tsx`: remover o `<option value="custom">A combinar / Personalizada</option>`.
- `page.tsx`: bloquear `handleSubmit` quando `duration` estiver vazio, exibindo erro no seletor.
- Texto de erro: indicar que a duração estimada é obrigatória.

## Fora do escopo

- Não alterar o tipo de preço `A combinar`.
- Não alterar validação de nome, valor ou demais etapas de criação.
- Não modificar a API ou o serviço de criação.

## Verificação

- Teste de validação: submit sem duração não chama `createService`.
- Interfaces: erro exibido quando a duração falta e limpo ao selecionar uma duração.
- `npm run check` e, se disponível, testes automatizados.
