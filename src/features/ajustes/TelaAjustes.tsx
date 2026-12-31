import { Cartao } from '@/design-system/Cartao'
import { Texto } from '@/design-system/Texto'
import { CartaoDoIdioma } from '@/features/idioma/CartaoDoIdioma'
import { useTextos } from '@/features/idioma/useTextos'
import { TelaEmpilhada } from '@/features/navegacao/TelaEmpilhada'
import { CartaoDoPerfil } from '@/features/perfil/CartaoDoPerfil'
import { CartaoDoConforto } from './CartaoDoConforto'

export function TelaAjustes() {
  const { ajustes, privacidade } = useTextos()

  return (
    <TelaEmpilhada titulo={ajustes.titulo}>
      <CartaoDoPerfil />
      <CartaoDoIdioma />
      <CartaoDoConforto />
      <Cartao>
        <Texto variante="secao" cabecalho>
          {privacidade.titulo}
        </Texto>
        {privacidade.paragrafos.map((paragrafo) => (
          <Texto key={paragrafo}>{paragrafo}</Texto>
        ))}
      </Cartao>
    </TelaEmpilhada>
  )
}
