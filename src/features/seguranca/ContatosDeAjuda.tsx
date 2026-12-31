import ExternalLink from 'lucide-react-native/icons/external-link'
import Phone from 'lucide-react-native/icons/phone'
import type { ReactNode } from 'react'

import { Cartao } from '@/design-system/Cartao'
import { ListaDeOpcoes } from '@/design-system/ListaDeOpcoes'
import { Texto } from '@/design-system/Texto'
import { REGIOES, type Regiao } from '@/domain/ajustes'
import { CONTATOS, type Contato } from '@/domain/contatos'
import { formatarData } from '@/domain/formatar-data'
import { useIdioma } from '@/features/idioma/useIdioma'
import { useTextos } from '@/features/idioma/useTextos'
import { AcaoExterna } from './AcaoExterna'

type Props = {
  /** Nula enquanto não se sabe. O adulto escolhe, e nenhuma é presumida. */
  regiao: Regiao | null
  aoEscolher: (regiao: Regiao) => void
  /** Junto da escolha: o que não deu para ler ou guardar. */
  avisos?: ReactNode
}

/** Os contatos de uma região. Tudo vem no app: não usa banco nem navegação, e abre também sem o diário. */
export function ContatosDeAjuda({ regiao, aoEscolher, avisos }: Props) {
  const { seguranca } = useTextos()

  return (
    <>
      <Cartao>
        <ListaDeOpcoes
          rotulo={seguranca.regiao.pergunta}
          opcoes={REGIOES.map((valor) => ({ valor, rotulo: seguranca.regiao.opcoes[valor] }))}
          escolhida={regiao}
          aoEscolher={aoEscolher}
        />
        <Texto variante="apoio" cor="textoSecundario">
          {seguranca.regiao.ajuda}
        </Texto>
        {avisos}
      </Cartao>

      {regiao === 'outro_lugar' && (
        <Cartao>
          <Texto variante="secao" cabecalho>
            {seguranca.emOutroLugar.titulo}
          </Texto>
          <Texto>{seguranca.emOutroLugar.descricao}</Texto>
        </Cartao>
      )}
      {regiao &&
        CONTATOS[regiao].map((contato) => <CartaoDoContato key={contato.nome} {...contato} />)}
      {regiao && CONTATOS[regiao].length > 0 && (
        <Texto variante="apoio" cor="textoSecundario">
          {seguranca.semInternet}
        </Texto>
      )}

      <Cartao>
        <Texto variante="secao" cabecalho>
          {seguranca.quando.titulo}
        </Texto>
        <Texto>{seguranca.quando.descricao}</Texto>
        <Texto variante="apoio" cor="textoSecundario">
          {seguranca.oQueNaoFaz}
        </Texto>
      </Cartao>
    </>
  )
}

function CartaoDoContato({ nome, telefone, fonte }: Contato) {
  const { seguranca } = useTextos()
  const { idioma } = useIdioma()
  const { titulo, descricao } = seguranca.contatos[nome]

  return (
    <Cartao>
      <Texto variante="secao" cabecalho>
        {titulo}
      </Texto>
      <Texto>{descricao}</Texto>
      {telefone && (
        <>
          <Texto variante="titulo" selecionavel>
            {telefone.escrito}
          </Texto>
          <AcaoExterna
            tipo={nome === 'emergencia' ? 'primario' : 'secundario'}
            icone={Phone}
            rotulo={seguranca.ligar(telefone.escrito)}
            dica={seguranca.dicas.ligar}
            endereco={`tel:${telefone.discar}`}
            seNaoAbrir={{ mensagem: seguranca.naoLigou, paraCopiar: telefone.escrito }}
          />
        </>
      )}
      <AcaoExterna
        icone={ExternalLink}
        rotulo={seguranca.abrirPagina}
        nomeAcessivel={`${seguranca.abrirPagina}: ${titulo}`}
        dica={seguranca.dicas.abrirPagina}
        endereco={fonte.url}
        seNaoAbrir={{ mensagem: seguranca.naoAbriu, paraCopiar: fonte.url }}
      />
      <Texto variante="apoio" cor="textoSecundario">
        {seguranca.fonte(fonte.nome, formatarData(fonte.conferidaEm, idioma))}
      </Texto>
    </Cartao>
  )
}
