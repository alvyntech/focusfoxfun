import { Campo } from '@/design-system/Campo'
import { ListaDeOpcoes } from '@/design-system/ListaDeOpcoes'
import { MensagemDeErro } from '@/design-system/MensagemDeErro'
import { Texto } from '@/design-system/Texto'
import { FAIXAS_ETARIAS, type FaixaEtaria } from '@/domain/faixa-etaria'
import { TAMANHO_DO_APELIDO, temJuntos } from '@/domain/perfil'
import { useTextos } from '@/features/idioma/useTextos'

type Props = {
  apelido: string
  aoMudarApelido: (apelido: string) => void
  /** Nula até o adulto escolher. Não há uma escolhida de antemão, para ninguém passar sem ver. */
  faixa: FaixaEtaria | null
  aoMudarFaixa: (faixa: FaixaEtaria) => void
  faltaFaixa?: boolean
}

/** Tudo o que o app pergunta sobre a criança, nas boas-vindas e em Ajustes. */
export function CamposDoPerfil({
  apelido,
  aoMudarApelido,
  faixa,
  aoMudarFaixa,
  faltaFaixa = false,
}: Props) {
  const { perfil } = useTextos()

  return (
    <>
      <Campo
        rotulo={perfil.apelido}
        valor={apelido}
        aoMudar={aoMudarApelido}
        ajuda={perfil.ajudaDoApelido}
        teclado={{
          autoCapitalize: 'words',
          autoComplete: 'off',
          autoCorrect: false,
          maxLength: TAMANHO_DO_APELIDO,
          returnKeyType: 'done',
        }}
      />
      <ListaDeOpcoes
        rotulo={perfil.faixa}
        opcoes={FAIXAS_ETARIAS.map((valor) => ({ valor, rotulo: perfil.faixas[valor] }))}
        escolhida={faixa}
        aoEscolher={aoMudarFaixa}
      />
      {faltaFaixa && <MensagemDeErro texto={perfil.faltaFaixa} />}
      {faixa && !temJuntos(faixa) && (
        <Texto variante="apoio" cor="textoSecundario">
          {perfil.soOAdulto}
        </Texto>
      )}
    </>
  )
}
