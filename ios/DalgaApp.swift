import SwiftUI
import WebKit

final class AppDelegate: NSObject, UIApplicationDelegate {
    func application(_ application: UIApplication, supportedInterfaceOrientationsFor window: UIWindow?) -> UIInterfaceOrientationMask { .portrait }
}

@main
struct DalgaApp: App {
    @UIApplicationDelegateAdaptor(AppDelegate.self) private var delegate
    @Environment(\.scenePhase) private var scenePhase
    @StateObject private var store = WebStore()

    var body: some Scene {
        WindowGroup {
            WebView(store: store)
                .ignoresSafeArea()
                .statusBarHidden(true)
                .onChange(of: scenePhase) { phase in
                    if phase != .active { store.pause() }
                }
        }
    }
}

@MainActor
final class WebStore: NSObject, ObservableObject, WKNavigationDelegate {
    let webView: WKWebView
    private let indexURL = Bundle.main.url(forResource: "index", withExtension: "html", subdirectory: "Game")
    private var rootURL: URL? { indexURL?.deletingLastPathComponent() }

    override init() {
        let config = WKWebViewConfiguration()
        config.websiteDataStore = .default()
        config.allowsInlineMediaPlayback = true
        config.mediaTypesRequiringUserActionForPlayback = []
        webView = WKWebView(frame: .zero, configuration: config)
        super.init()
        webView.navigationDelegate = self
        webView.isOpaque = false
        webView.backgroundColor = .black
        webView.scrollView.isScrollEnabled = false
        webView.scrollView.bounces = false
        webView.scrollView.contentInsetAdjustmentBehavior = .never
        loadGame()
    }

    func loadGame() {
        guard let indexURL, let rootURL else { return }
        webView.loadFileURL(indexURL, allowingReadAccessTo: rootURL)
    }

    func pause() {
        webView.evaluateJavaScript("window.dalgaPause?.()", completionHandler: nil)
    }

    func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction, decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        guard let url = action.request.url, url.isFileURL, let root = rootURL?.standardizedFileURL.path else {
            decisionHandler(.cancel)
            return
        }
        let path = url.standardizedFileURL.path
        decisionHandler(path == root || path.hasPrefix(root + "/") ? .allow : .cancel)
    }

    func webViewWebContentProcessDidTerminate(_ webView: WKWebView) {
        loadGame()
    }
}

struct WebView: UIViewRepresentable {
    let store: WebStore
    func makeUIView(context: Context) -> WKWebView { store.webView }
    func updateUIView(_ uiView: WKWebView, context: Context) {}
}
