Kaze — 風

Launcher para Samsung Tizen, derivado de Settle e Arn0.

Fileiras com menu lateral, tamanhos, espaçamento, ordem, visibilidade, cores,
perfis, desfazer e backup da organização. Tema roxo com cores por serviço.
Dois docks, Nuvio Legacy, TizenTube e playlists do Spotify pelas integrações
existentes. Aerial com inatividade e retorno à seleção; Vetro para Home,
volume, controle da TV e informações de memória.

Preparar no PC:
  npm test
  npm run build:public
  npm run preview

Python 3 e Node.js são necessários. Não há bibliotecas adicionais para compilar.
O instalador sem assinatura aparece em dist/Kaze-1.6.0.wgt. A assinatura e a
instalação continuam dependendo das ferramentas e certificados da Samsung.

Configuração privada:
  Copiar src/js/config.local.example.js para src/js/config.local.js e preencher
  somente as chaves e opções desejadas. npm run build inclui essa configuração
  em um pacote privado. npm run build:public sempre a substitui por valores vazios.
  Canais e catálogo podem ser definidos no arquivo local, conforme o exemplo.
  private/runtime/ guarda, apenas neste PC, a configuração e as capas da TV
  atual. O build local incorpora essa cópia; o público sempre a ignora.

Spotify e recomendações do TizenTube precisam dos respectivos serviços de apoio
já configurados na TV. O fork não inclui tokens, conta Spotify, histórico,
playlists pessoais, certificados ou o catálogo privado do proprietário.
Sem configuração, as fontes correspondentes permanecem vazias.

Compatibilidade:
  A identificação SettleTv01.Settle e os nomes internos de armazenamento foram
  mantidos para preservar os dados da instalação atual. Este pacote substitui
  o Settle existente; não é uma segunda instalação independente.
  Confirmado na Samsung Q60B com Tizen 6.5; outros modelos exigem testes.
  A prévia de PC não simula os serviços nativos da TV.

Código:
  src/ contém o aplicativo que será empacotado, sem aplicar remendos a um WGT.
  src/js/app.js é o núcleo herdado em formato agrupado; os módulos originais
  estão preservados no histórico upstream. Os módulos novos são arquivos separados.
  integrations/aerial/return.js é o adaptador para o aplicativo Aerial separado.
  Alterar esse adaptador não atualiza o Aerial automaticamente.

Atualizações:
  Não instalar atualizações oficiais do Settle por cima do Kaze. Incorporar as
  mudanças do upstream neste código, testar e gerar um novo pacote do Kaze.
  O preparador anterior de preservação continua disponível no projeto Linux.

Licenças e créditos: LICENSE, LICENSE-APL-Launcher, NOTICE.md e src/fonts/.
Repositório: https://github.com/kaioleite8/Kaze
Base upstream: https://github.com/SherrySingh03/settle

Catálogos do Nuvio (1.6.0):
  Menu lateral > Criar fileira > Catálogos do Nuvio.
  Escolha uma fonte ou busque pelo nome do catálogo. Abra a prévia para conferir
  os títulos já lançados; ajuste nome, quantidade, gênero e posição e adicione.
  Fontes que exigem pesquisa ou parâmetros não suportados não viram fileiras.
  Máximo de 20 fileiras personalizadas; somente as visíveis são atualizadas.
  Ao trocar de perfil ou alterar addons no Nuvio, use Sincronizar fontes do Nuvio.

Ponte de leitura do Nuvio:
  Código em integrations/nuvio/. Compilar Catalogs.csproj para netcoreapp3.1
  com um SDK .NET compatível e os reference packs correspondentes.
  Instalar KazeNuvioCatalogs.dll, .deps.json e .runtimeconfig.json em
  /home/owner/share/settle-personal/ (modo 600), usando o acesso root do Vetro.
  O caminho é o mesmo consultado por src/js/vetro.js. O perfil é lido da pasta
  de dados NuvioTV002.Nuvio. Esta integração foi testada no Tizen 6.5 da Q60B.
  As configurações pessoais das fontes permanecem no Nuvio e não são distribuídas.
