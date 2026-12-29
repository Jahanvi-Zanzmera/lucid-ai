"use client";

export default function PreferencesTab() {
    return (
        <div className="space-y-8">
            <section>
                <h2 className="text-lg font-semibold text-night-sky mb-4">Display Preferences</h2>
                <div className="space-y-6">
                    <div className="flex items-center justify-between p-4 border border-night-sky/20 rounded-lg bg-paper">
                        <div>
                            <h3 className="font-medium text-night-sky">Dark Mode</h3>
                            <p className="text-sm text-night-sky/60">Switch to dark theme</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                            <input type="checkbox" className="sr-only peer" />
                            <div className="w-11 h-6 bg-night-sky/20 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-tangerine/30 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-paper after:border-night-sky/30 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-tangerine"></div>
                        </label>
                    </div>

                    <div className="flex items-center justify-between p-4 border border-night-sky/20 rounded-lg bg-paper">
                        <div>
                            <h3 className="font-medium text-night-sky">Email Notifications</h3>
                            <p className="text-sm text-night-sky/60">Receive notifications via email</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                            <input type="checkbox" className="sr-only peer" defaultChecked />
                            <div className="w-11 h-6 bg-night-sky/20 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-tangerine/30 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-paper after:border-night-sky/30 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-tangerine"></div>
                        </label>
                    </div>
                </div>
            </section>

            <section>
                <h2 className="text-lg font-semibold text-night-sky mb-4">Privacy Settings</h2>
                <div className="space-y-6">
                    <div className="flex items-center justify-between p-4 border border-night-sky/20 rounded-lg bg-paper">
                        <div>
                            <h3 className="font-medium text-night-sky">Profile Visibility</h3>
                            <p className="text-sm text-night-sky/60">Make your profile public to all users</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                            <input type="checkbox" className="sr-only peer" defaultChecked />
                            <div className="w-11 h-6 bg-night-sky/20 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-tangerine/30 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-paper after:border-night-sky/30 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-tangerine"></div>
                        </label>
                    </div>

                    <div className="flex items-center justify-between p-4 border border-night-sky/20 rounded-lg bg-paper">
                        <div>
                            <h3 className="font-medium text-night-sky">Show Online Status</h3>
                            <p className="text-sm text-night-sky/60">Let others see when you&apos;re online</p>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                            <input type="checkbox" className="sr-only peer" defaultChecked />
                            <div className="w-11 h-6 bg-night-sky/20 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-tangerine/30 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-paper after:border-night-sky/30 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-tangerine"></div>
                        </label>
                    </div>
                </div>
            </section>
        </div>
    );
}
