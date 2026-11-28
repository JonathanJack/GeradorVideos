# Biblioteca de packs — inventário inicial

Os itens novos estão em `prioridade-1.js`, registrados automaticamente por `assets/scenery/index.js`. Use `asset` com o ID indicado em qualquer storyboard. O motor já carrega módulos Three.js; não há GLB/glTF. Unidade: metro, origem no centro da base, frente +Z. Todos os modelos novos são estáticos; `cancela_entrada` tem variante `aberta` e parâmetro `angulo` (definido na construção, não animado por `etapa`). `barraca_campo` tem variantes `medica` e `desgastada`; `tambor_descarte` tem `azul`; `galao_agua` tem `opaco`. Parâmetros e dimensões completos: `catalog/CATALOG.md`.

Status: **criado** = implementação nova registrada; **reaproveitado** = recurso existente; **pendente** = não existe como asset/clip específico. “Parcial” não significa que todos os itens ou variantes do pedido existam. Modelos novos não são fisicamente simulados nem vêm com materiais danificados automaticamente. Não foram criados arquivos GLB nem novas animações de personagens.

| Pack | Estado | Criados / reaproveitados | Pendentes principais |
|---|---|---|---|
| Personagens base | Parcial | presets `homem`, `mulher`, `construtor`, `engenheiro`, `engenheira`, `servente`; cores, chapéu e ferramenta via overrides | modelos específicos de sobreviventes, guarda e cientista; roupas rasgadas, mochila, colete e máscara |
| Animações humanas | Parcial | `walk`, `run`, `carry`, `push`, `hammer`, `point`, `look_around`, `crouch`, `cheer`, `surprised` | puxar, tropeçar, cair, abraçar, dançar, medo e exaustão dedicados |
| Zumbis/infectados | Pendente | nenhum asset ou clip dedicado | personagens, roupas, variações e todas as animações solicitadas |
| Veículos comuns | Parcial | `carro_sedan`, `carro_hatch`, `onibus`, `caminhao_cacamba` | picape, van, caminhão pequeno, moto, bicicleta e estados danificados |
| Veículos apocalipse | Pendente | nenhum modelo dedicado | todos os veículos e acessórios solicitados |
| Veículos militares | Pendente | nenhum modelo dedicado | jipe, caminhão, blindado, utilitário e estados |
| Aeronaves | Pendente | nenhum modelo dedicado | helicóptero, drone e versão caída |
| Construções básicas | Parcial | criado `barraca_campo`; existentes `casa_simples`, `galpao` | abrigo, depósito, posto, torre e variantes de dano |
| Estruturas defensivas | Parcial | criados `cancela_entrada`, `barricada_madeira`, `sacos_areia`, `bloco_concreto`; existentes `muro`, `cerca`, `barreira` | portão, guarita, torre, barricada metálica, arame e barreira improvisada |
| Cidade modular | Parcial | `rua_reta`, `poste_luz`, `semaforo`, `loja`, `casa_simples`, `predio_apartamentos` | farmácia, oficina, estacionamento e estados de abandono/destruição |
| Destruição e ruínas | Parcial | criado `entulho_obra` | parede, janela, porta, telhado, rua, vidro, poste e carro destruídos |
| Outbreak/contaminação | Parcial | criados `tambor_descarte`, `maca_medica`; `barraca_campo` variante `medica` como tenda simples; existentes `cone`, `barreira` | fita, cilindros dedicados, contêiner, símbolo biológico, portas, avisos e sacos |
| Suprimentos/loot | Parcial | criados `kit_medico`, `galao_agua`; existente `caixa_madeira` | latas, garrafas, mochila, rádio, lanterna, pilhas, corda, ferramentas e mantimentos |
| Construção/ferramentas | Parcial | `pilha_tijolos`, `saco_cimento`, `tubo`, `escada`, `carrinho_mao`; martelo e pá nas mãos de personagens | ferramentas soltas e demais materiais específicos |
| Máquinas/infraestrutura | Parcial | `tanque`, `tubo`, `helice`, `guindaste` | gerador, transformador, painéis, bomba, válvulas e empilhadeira |
| Água/sobrevivência | Parcial | criado `galao_agua`; existentes `tanque`, `tubo` | balde, lona, tambor, filtro, coletor, torneira e bomba específicos |
| Natureza/terreno | Parcial | `chao`, `arvore_redonda`, `arvore_pinheiro`, `arbusto`, `monte` | tronco, lama, poça e pedras dedicadas |
| Clima/efeitos | Parcial | chuva de ambiente; fluxos `ar`, `poeira`, `fumaca`, `fagulha`, `fogo`, `vapor`, `agua`, `eletricidade` | névoa, cinza, raio e respingo dedicados |
| Ciência/engenharia | Parcial | `foguete_agua`, `helice`, `forma` | robô, braço, bancada, laboratório, sensores, peças e base específicos |
| Elementos explicativos | Parcial | `elementos` de seta, ícone e etiqueta, `textos`, `fluxos`; overlays 2D do motor | setas 3D e trajetória/altura/destaque dedicados |

## Uso e dependências

`three` já é dependência do projeto. No storyboard: `{"id":"entrada","asset":"cancela_entrada","variante":"aberta","pos":[0,0,0]}`. Use `anim` no objeto inteiro para deslocar ou girar o conjunto; o braço não possui controle independente de abertura no tempo. A barraca médica é apenas uma mudança de cor, sem cruz ou interior; o tambor tem alerta genérico, não símbolo biológico. `entulho_obra` é estático, não uma parede destrutível. Veja dimensões e variantes no catálogo e verifique os enquadramentos na prévia existente (`npm run preview`).
