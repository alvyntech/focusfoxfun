import { useRouter } from 'expo-router'
import BookOpen from 'lucide-react-native/icons/book-open'

import { Botao } from '@/design-system/Botao'
import { Cartao } from '@/design-system/Cartao'
import { Livro } from '@/design-system/ilustracoes/Livro'
import { Texto } from '@/design-system/Texto'
import { BotoesDosTemas } from '@/features/diario/BotoesDosTemas'
import { useTextos } from '@/features/idioma/useTextos'
import { TelaDeAba } from '@/features/navegacao/TelaDeAba'

/**
 * A tela B, que abre com a microaula. É provisória: nenhuma família foi ouvida, e a B é o desempate do
 * RF02 (docs/validacao/decisao-tela-inicial.md). O conteúdo do dia entra na #22.
 */
export function TelaInicial() {
  const router = useRouter()
  const { inicio } = useTextos()

  return (
    <TelaDeAba titulo={inicio.titulo}>
      <Cartao>
        <Texto variante="secao" cabecalho>
          {inicio.microaula.titulo}
        </Texto>
        <Texto cor="textoSecundario">{inicio.microaula.descricao}</Texto>
        <Botao
          rotulo={inicio.microaula.abrir}
          icone={BookOpen}
          aoTocar={() => router.navigate('/microaulas')}
        />
        <Livro />
      </Cartao>
      <Cartao>
        <Texto variante="secao" cabecalho>
          {inicio.diario.titulo}
        </Texto>
        <Texto cor="textoSecundario">{inicio.diario.descricao}</Texto>
        <BotoesDosTemas
          aoEscolher={(tema) => router.navigate({ pathname: '/novo-registro', params: { tema } })}
        />
        <Botao
          tipo="secundario"
          rotulo={inicio.diario.abrir}
          aoTocar={() => router.navigate('/diario')}
        />
      </Cartao>
      <Cartao>
        <Texto variante="secao" cabecalho>
          {inicio.juntos.titulo}
        </Texto>
        <Texto cor="textoSecundario">{inicio.juntos.descricao}</Texto>
        <Botao
          tipo="secundario"
          rotulo={inicio.juntos.abrir}
          aoTocar={() => router.navigate('/juntos')}
        />
      </Cartao>
    </TelaDeAba>
  )
}
