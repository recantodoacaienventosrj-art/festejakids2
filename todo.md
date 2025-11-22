# Sistema de Gestão de Festas - TODO

## Banco de Dados
- [x] Criar tabela `parties` com campos: código, cliente, data_fechamento, data_festa, valor_festa, valor_recebido, convidados, telefone
- [x] Criar tabela `payments` para rastrear pagamentos individuais
- [x] Importar dados da planilha para o banco de dados (63 festas importadas)
- [ ] Criar índices para melhor performance

## Backend (tRPC Procedures)
- [x] Criar procedure `parties.list` - listar todas as festas com filtros
- [x] Criar procedure `parties.get` - obter detalhes de uma festa específica
- [x] Criar procedure `parties.create` - criar nova festa
- [x] Criar procedure `parties.update` - atualizar dados de uma festa
- [x] Criar procedure `parties.delete` - deletar uma festa
- [x] Criar procedure `payments.add` - registrar novo pagamento
- [x] Criar procedure `payments.list` - listar pagamentos de uma festa
- [x] Criar procedure `dashboard.stats` - obter estatísticas gerais (total, recebido, a receber)
- [x] Criar testes unitários para os procedures (5 testes passando)

## Frontend - Páginas
- [x] Criar página Dashboard com estatísticas gerais (melhorada com design visual)
- [x] Criar página Lista de Festas com tabela e filtros
- [x] Criar página Detalhes da Festa
- [x] Criar página Criar/Editar Festa
- [x] Criar página Gerenciar Pagamentos (página dedicada com interface melhorada)

## Frontend - Componentes
- [x] Criar componente de tabela reutilizável (implementado em PartiesList)
- [ ] Criar componente de formulário para festa
- [x] Criar componente de histórico de pagamentos (implementado em PartyDetail)
- [x] Criar componente de estatísticas (cards) (implementado em Dashboard)
- [x] Criar componente de filtros (implementado em PartiesList)

## UI/UX
- [x] Definir design system e paleta de cores
- [x] Implementar layout responsivo
- [x] Adicionar navegação principal (top nav)
- [x] Implementar loading states e empty states
- [x] Adicionar validações de formulário (implementadas em PartyForm)
- [x] Aprimorar design visual com gradientes e sombras
- [x] Adicionar estilos customizados no CSS

## Funcionalidades Avançadas
- [ ] Exportar dados para Excel
- [ ] Filtrar festas por data, cliente, status de pagamento
- [ ] Buscar festas por nome ou código
- [ ] Calcular automaticamente valores pendentes
- [ ] Notificações para festas próximas

## Testes e Deploy
- [ ] Testar fluxo completo de CRUD
- [ ] Testar responsividade em mobile
- [ ] Testar autenticação
- [ ] Criar checkpoint para publicação
- [ ] Publicar o sistema
