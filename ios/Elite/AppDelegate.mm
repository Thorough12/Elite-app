#import "AppDelegate.h"
#import <Firebase.h>
#import <React/RCTBundleURLProvider.h>
#import <AVFoundation/AVFoundation.h>

@implementation AppDelegate

- (BOOL)application:(UIApplication *)application didFinishLaunchingWithOptions:(NSDictionary *)launchOptions
{
  [FIRApp configure];
  
  // Configure audio session for BOTH recording and playback
  [self configureAudioSession];
  
  self.moduleName = @"Elite";
  self.initialProps = @{};

  return [super application:application didFinishLaunchingWithOptions:launchOptions];
}

- (void)configureAudioSession
{
  AVAudioSession *audioSession = [AVAudioSession sharedInstance];
  NSError *error = nil;
  
  // Set category that supports both recording and playback
  BOOL success = [audioSession setCategory:AVAudioSessionCategoryPlayAndRecord 
                               withOptions:AVAudioSessionCategoryOptionDefaultToSpeaker | 
                                          AVAudioSessionCategoryOptionAllowBluetooth
                                     error:&error];
  
  if (!success || error) {
    NSLog(@"Error setting audio session category: %@", error.localizedDescription);
    return;
  }
  
  // Set mode for better audio quality
  success = [audioSession setMode:AVAudioSessionModeDefault error:&error];
  if (!success || error) {
    NSLog(@"Error setting audio session mode: %@", error.localizedDescription);
  }
  
  // Activate the audio session
  success = [audioSession setActive:YES error:&error];
  if (!success || error) {
    NSLog(@"Error activating audio session: %@", error.localizedDescription);
  }
  
  NSLog(@"Audio session configured successfully");
}

- (NSURL *)sourceURLForBridge:(RCTBridge *)bridge
{
  return [self bundleURL];
}

- (NSURL *)bundleURL
{
#if DEBUG
  return [[RCTBundleURLProvider sharedSettings] jsBundleURLForBundleRoot:@"index"];
#else
  return [[NSBundle mainBundle] URLForResource:@"main" withExtension:@"jsbundle"];
#endif
}

// Handle audio interruptions properly
- (void)applicationWillResignActive:(UIApplication *)application
{
  // Don't deactivate audio session - let it handle interruptions naturally
}

- (void)applicationDidBecomeActive:(UIApplication *)application
{
  // Ensure audio session is active when returning to app
  [self configureAudioSession];
}

@end
