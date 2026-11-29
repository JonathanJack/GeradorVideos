// Lista editorial da revisão 3. Exclui pranchas ampliadas e representações contraditórias.
export const grupos = {
  "hopi-hari": [
    {
      "ate": 1,
      "art": [
        "hopi-014-entrada-generica.png",
        "hopi-015-visitantes-genericos.png"
      ],
      "docs": [
        3,
        4
      ]
    },
    {
      "ate": 4,
      "art": [
        "hopi-013-passeio-generico.png"
      ],
      "docs": [
        1,
        2,
        5
      ]
    },
    {
      "ate": 8,
      "art": [
        "hopi-002.png"
      ],
      "docs": []
    }
  ],
  "verruckt": [
    {
      "ate": 3,
      "art": [
        "verruckt-002.png"
      ],
      "docs": [
        1,
        2,
        3,
        4
      ]
    },
    {
      "ate": 6,
      "art": [
        "verruckt-016-socorro.png"
      ],
      "docs": [
        5
      ]
    },
    {
      "ate": 8,
      "art": [
        "verruckt-017-investigacao.png"
      ],
      "docs": []
    }
  ],
  "dreamworld": [
    {
      "ate": 3,
      "art": [
        "dreamworld-005-operacao-generica.png"
      ],
      "docs": [
        3,
        5,
        1
      ]
    },
    {
      "ate": 5,
      "art": [
        "dreamworld-002.png"
      ],
      "docs": []
    },
    {
      "ate": 8,
      "art": [
        "dreamworld-010-pericia.png"
      ],
      "docs": [
        2,
        4
      ]
    }
  ],
  "the-smiler": [
    {
      "ate": 3,
      "art": [
        "smiler-001.png"
      ],
      "docs": [
        1,
        2,
        3,
        4,
        5
      ]
    },
    {
      "ate": 8,
      "art": [
        "smiler-004.png"
      ],
      "docs": []
    }
  ]
};

export function agruparCenas(sb,cap,manifest,aceitar){
 const g=grupos[cap.slug];let cursor=0;
 if(!g||sb.cenas.length!==g.at(-1).ate)throw Error('Storyboard de narração inesperado: '+cap.slug);
 return g.map(({ate,art,docs})=>{
  const inicio=sb.cenas[cursor].inicio,fim=sb.cenas[ate-1].fim;
  const subtitulo=sb.cenas[cursor].hibrido.subtitulo;cursor=ate;
  const planos=[];
  for(const d of docs){
   const item=manifest[d-1],f='assets/'+item.arquivo;
   if(aceitar(f,true))planos.push({documento:f,movimento:'out',subtitulo:item.rotulo});
  }
  for(const nome of art){
   const f='assets/geradas/'+nome;
   if(!aceitar(f,false))throw Error('Ilustração obrigatória ausente, inválida ou repetida: '+cap.slug+'/'+f);
   planos.push({ilustracao:f,movimento:'in',subtitulo});
  }
  if(!planos.length)throw Error('Bloco sem imagens.');
  return {inicio,fim,cenario:'vazio',hibrido:{tipo:'documental',subtitulo,planos}};
 });
}
