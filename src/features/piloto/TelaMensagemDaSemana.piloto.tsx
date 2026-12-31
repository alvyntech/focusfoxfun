import { useLocalSearchParams } from 'expo-router'
import Mail from 'lucide-react-native/icons/mail'
import { useCallback } from 'react'

import type { Repositorios } from '@/data/repositorios'
import { Cartao } from '@/design-system/Cartao'
import { Texto } from '@/design-system/Texto'
import { formatarData } from '@/domain/formatar-data'
import { linkDoEmail, semanaAte } from '@/domain/semana.piloto'
import { FalhaAoLer } from '@/features/banco/FalhaAoLer'
import { useLeitura } from '@/features/banco/useLeitura'
import { useIdioma } from '@/features/idioma/useIdioma'
import { useHoje } from '@/features/inicio/useHoje'
import { TelaEmpilhada } from '@/features/navegacao/TelaEmpilhada'
import { useTemJuntos } from '@/features/perfil/useTemJuntos'
import { AcaoExterna } from '@/features/seguranca/AcaoExterna'
import { useTextosDoPiloto } from './useTextosDoPiloto.piloto'

// O Expo só troca pelo valor do build com o nome escrito assim. O metro.config.js exige que ele exista.
const ENDERECO = process.env.EXPO_PUBLIC_EMAIL_DO_PILOTO!

/**
 * A mensagem da semana, pronta para o programa de e-mail. Leva só contagens: o apelido e o que a família
 * escreveu não são lidos aqui. O app não envia nada nem fica sabendo se a pessoa enviou.
 */
export function TelaMensagemDaSemana() {
  const { ate: fim } = useLocalSearchParams<{ ate?: string }>()
  const { idioma } = useIdioma()
  const { mensagem } = useTextosDoPiloto()
  const temJuntos = useTemJuntos()
  const { de, ate } = semanaAte(fim, useHoje())
  const { dados, falhou, reler } = useLeitura(
    useCallback(
      async ({ uso, sessoes }: Repositorios) => ({
        dias: (await uso.dias(de, ate)).length,
        sessoes: (await sessoes.listar({ de, ate })).length,
      }),
      [de, ate],
    ),
  )

  const corpo =
    dados &&
    [
      mensagem.semana(formatarData(de, idioma), formatarData(ate, idioma)),
      mensagem.dias(dados.dias),
      // Abaixo de 2 anos, Juntos não aparece em lugar nenhum do app.
      ...(temJuntos ? [mensagem.sessoes(dados.sessoes)] : []),
      '',
      mensagem.comoFoi,
      '',
    ].join('\n')

  return (
    <TelaEmpilhada titulo={mensagem.titulo}>
      <Texto>{mensagem.comoFunciona}</Texto>
      {falhou && <FalhaAoLer aoTentarDeNovo={() => void reler()} />}
      {corpo && (
        <>
          <Cartao>
            <Texto variante="secao" cabecalho>
              {mensagem.oQueVai}
            </Texto>
            <Texto selecionavel>{corpo.trim()}</Texto>
            <Texto variante="apoio" cor="textoSecundario">
              {mensagem.oQueNaoVai}
            </Texto>
          </Cartao>
          <AcaoExterna
            tipo="primario"
            icone={Mail}
            rotulo={mensagem.abrir}
            dica={mensagem.dica}
            endereco={linkDoEmail(ENDERECO, mensagem.assunto, corpo)}
            seNaoAbrir={{ mensagem: mensagem.naoAbriu, paraCopiar: ENDERECO }}
          />
        </>
      )}
    </TelaEmpilhada>
  )
}
