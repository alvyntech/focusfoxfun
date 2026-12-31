import { Cartao } from '@/design-system/Cartao'
import { Texto } from '@/design-system/Texto'
import { CartaoDoIdioma } from '@/features/idioma/CartaoDoIdioma'
import { useTextos } from '@/features/idioma/useTextos'
import { TelaEmpilhada } from '@/features/navegacao/TelaEmpilhada'

// O idioma já vale. O resto é provisório, até a #33.
export function TelaAjustes() {
  const { ajustes } = useTextos()

  return (
    <TelaEmpilhada titulo={ajustes.titulo}>
      <CartaoDoIdioma />
      <Cartao>
        <Texto cor="textoSecundario">{ajustes.emBreve}</Texto>
      </Cartao>
    </TelaEmpilhada>
  )
}
