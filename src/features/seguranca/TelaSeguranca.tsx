import ExternalLink from 'lucide-react-native/icons/external-link'
import Phone from 'lucide-react-native/icons/phone'
import { useState } from 'react'

import type { Repositorios } from '@/data/repositorios'
import { Cartao } from '@/design-system/Cartao'
import { ListaDeOpcoes } from '@/design-system/ListaDeOpcoes'
import { MensagemDeErro } from '@/design-system/MensagemDeErro'
import { Texto } from '@/design-system/Texto'
import { REGIOES, type Regiao } from '@/domain/ajustes'
import { CONTATOS, type Contato } from '@/domain/contatos'
import { formatarData } from '@/domain/formatar-data'
import { FalhaAoLer } from '@/features/banco/FalhaAoLer'
import { useLeitura } from '@/features/banco/useLeitura'
import { useIdioma } from '@/features/idioma/useIdioma'
import { useTextos } from '@/features/idioma/useTextos'
import { TelaEmpilhada } from '@/features/navegacao/TelaEmpilhada'
import { AcaoExterna } from './AcaoExterna'

const lerRegiao = async ({ ajustes }: Repositorios) => (await ajustes.ler()).regiao

/** Tudo o que está aqui vem no app. Do banco sai só a região, e nada do diário. */
export function TelaSeguranca() {
  const { seguranca } = useTextos()
  const { dados, falhou, reler, escrever } = useLeitura(lerRegiao)
  const [escolhida, setEscolhida] = useState<Regiao | null>(null)
  const [naoGuardou, setNaoGuardou] = useState(false)
  // Vale na hora, mesmo sem conseguir ler ou guardar: quem precisa do contato não pode esperar pelo banco.
  const regiao = escolhida ?? dados ?? null

  async function escolher(nova: Regiao) {
    setEscolhida(nova)
    setNaoGuardou(false)
    try {
      await escrever(({ ajustes }) => ajustes.mudar({ regiao: nova }))
    } catch {
      setNaoGuardou(true)
    }
  }

  return (
    <TelaEmpilhada titulo={seguranca.titulo}>
      <Cartao>
        <ListaDeOpcoes
          rotulo={seguranca.regiao.pergunta}
          opcoes={REGIOES.map((valor) => ({ valor, rotulo: seguranca.regiao.opcoes[valor] }))}
          escolhida={regiao}
          aoEscolher={(nova) => void escolher(nova)}
        />
        <Texto variante="apoio" cor="textoSecundario">
          {seguranca.regiao.ajuda}
        </Texto>
        {falhou && <FalhaAoLer aoTentarDeNovo={() => void reler()} />}
        {naoGuardou && <MensagemDeErro texto={seguranca.regiao.naoGuardou} />}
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
    </TelaEmpilhada>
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
