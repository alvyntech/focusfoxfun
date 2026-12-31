/**
 * Cobre a imagem do app na lista de recentes, onde o diário ficaria à vista de quem pega o aparelho
 * (docs/drafts/perguntas-v1.md, Q28). Fica no código nativo porque precisa valer antes de o
 * JavaScript carregar e mesmo que ele falhe. Veja docs/adr/0007-chave-e-abertura-do-banco.md.
 */
const { CodeGenerator, withAppDelegate, withMainActivity } = require('expo/config-plugins')

// O FLAG_SECURE também impede a família de capturar a tela. Por isso ele fica só nas versões do
// Android em que não há outro jeito.
const NO_ANDROID = `    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
      setRecentsScreenshotEnabled(false)
    } else {
      window.addFlags(android.view.WindowManager.LayoutParams.FLAG_SECURE)
    }`

const LIGAR_NO_IPHONE = `    CoberturaNosRecentes.unica.ligar()`

// Uma janela por cima de todas, para cobrir também os diálogos e as folhas. Ela entra antes de o iOS
// tirar a imagem dos recentes, e uma captura de tela com o app em uso continua funcionando.
const COBERTURA_NO_IPHONE = `
@MainActor
final class CoberturaNosRecentes: NSObject {
  static let unica = CoberturaNosRecentes()
  private var janela: UIWindow?

  func ligar() {
    let centro = NotificationCenter.default
    centro.addObserver(
      self, selector: #selector(cobrir), name: UIScene.willDeactivateNotification, object: nil)
    centro.addObserver(
      self, selector: #selector(descobrir), name: UIScene.didActivateNotification, object: nil)
  }

  @objc private func cobrir(_ aviso: Notification) {
    guard janela == nil, let cena = aviso.object as? UIWindowScene else { return }
    let tela = UIViewController()
    tela.view.backgroundColor = .systemBackground
    let nova = UIWindow(windowScene: cena)
    nova.windowLevel = .alert + 1
    nova.rootViewController = tela
    nova.isHidden = false
    janela = nova
  }

  @objc private func descobrir(_ aviso: Notification) {
    janela?.isHidden = true
    janela = nil
  }
}`

const inserir = (src, trecho) =>
  CodeGenerator.mergeContents({ src, comment: '//', ...trecho }).contents

function cobrirNoAndroid(config) {
  return withMainActivity(config, (mod) => {
    mod.modResults.contents = inserir(mod.modResults.contents, {
      newSrc: NO_ANDROID,
      tag: 'cobrir-nos-recentes',
      anchor: /super\.onCreate\(null\)/,
      offset: 1,
    })
    return mod
  })
}

function cobrirNoIphone(config) {
  return withAppDelegate(config, (mod) => {
    const ligado = inserir(mod.modResults.contents, {
      newSrc: LIGAR_NO_IPHONE,
      tag: 'cobrir-nos-recentes',
      anchor: /return super\.application\(application, didFinishLaunchingWithOptions/,
      offset: 0,
    })
    mod.modResults.contents = inserir(ligado, {
      newSrc: COBERTURA_NO_IPHONE,
      tag: 'cobrir-nos-recentes-janela',
      anchor: /^class ReactNativeDelegate/m,
      offset: 0,
    })
    return mod
  })
}

module.exports = (config) => cobrirNoIphone(cobrirNoAndroid(config))
