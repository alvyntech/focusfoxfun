import { IrPara } from '@/features/navegacao/IrPara'

// Um link para uma tela que não existe abre o app no início, no lugar do aviso em inglês do Expo Router.
export default function NaoEncontrada() {
  return <IrPara rota="/" />
}
