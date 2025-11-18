import UIKit
import React
import React_RCTAppDelegate
import ReactAppDependencyProvider
import FirebaseCore
import AVFoundation

@main
class AppDelegate: UIResponder, UIApplicationDelegate {
  var window: UIWindow?

  var reactNativeDelegate: ReactNativeDelegate?
  var reactNativeFactory: RCTReactNativeFactory?

  func application(
    _ application: UIApplication,
    didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]? = nil
  ) -> Bool {

    // ⭐ Firebase Init
    FirebaseApp.configure()

    // ⭐ Configure audio session (your migrated Objective-C code)
    configureAudioSession()

    // React Native setup
    let delegate = ReactNativeDelegate()
    let factory = RCTReactNativeFactory(delegate: delegate)
    delegate.dependencyProvider = RCTAppDependencyProvider()

    reactNativeDelegate = delegate
    reactNativeFactory = factory

    window = UIWindow(frame: UIScreen.main.bounds)

    factory.startReactNative(
      withModuleName: "elite",   // ← Matches your previous moduleName
      in: window,
      launchOptions: launchOptions
    )

    return true
  }

  // MARK: - Audio Session Migration (from your .mm file)
  private func configureAudioSession() {
    let audioSession = AVAudioSession.sharedInstance()

    do {
      try audioSession.setCategory(.playAndRecord,
                                   options: [.defaultToSpeaker, .allowBluetooth])

      try audioSession.setMode(.default)

      try audioSession.setActive(true)

      print("Audio session configured successfully")
    } catch {
      print("Audio session error:", error.localizedDescription)
    }
  }

  func applicationWillResignActive(_ application: UIApplication) {
    // Keep session active; let interruptions occur naturally (same as old ObjC)
  }

  func applicationDidBecomeActive(_ application: UIApplication) {
    configureAudioSession()  // Ensure audio session re-activates
  }
}


class ReactNativeDelegate: RCTDefaultReactNativeFactoryDelegate {

  override func sourceURL(for bridge: RCTBridge) -> URL? {
    bundleURL()
  }

  override func bundleURL() -> URL? {
#if DEBUG
    return RCTBundleURLProvider.sharedSettings().jsBundleURL(forBundleRoot: "index")
#else
    return Bundle.main.url(forResource: "main", withExtension: "jsbundle")
#endif
  }
}
