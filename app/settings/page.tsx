"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import BackButton from "@/components/BackButton";
import { ArrowLeft, Eye, EyeOff } from "lucide-react";
import { useToast } from "@/app/context/ToastContext";

export default function SettingsPage() {
    const router = useRouter();
    const { data: session, status, update } = useSession();
    const { addToast } = useToast();

    const [loading, setLoading] = useState(false);
    const [activeTab, setActiveTab] = useState<"profile" | "password">("profile");
    
    // Profile form
    const [profileName, setProfileName] = useState("");
    const [profileChanges, setProfileChanges] = useState(false);

    // Password form
    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [showCurrentPassword, setShowCurrentPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    useEffect(() => {
        if (status === "unauthenticated") {
            router.push("/login");
        }
    }, [status, router]);

    useEffect(() => {
        if (session?.user?.name) {
            setProfileName(session.user.name);
        }
    }, [session]);

    useEffect(() => {
        if (profileName !== (session?.user?.name || "")) {
            setProfileChanges(true);
        } else {
            setProfileChanges(false);
        }
    }, [profileName, session]);

    const handleSaveProfile = async () => {
        if (!profileName.trim()) {
            addToast("Name cannot be empty", "error");
            return;
        }

        setLoading(true);
        try {
            const res = await fetch("/api/user/update-profile", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name: profileName }),
            });

            const data = await res.json();

            if (!res.ok) {
                addToast(data.error || "Failed to update profile", "error");
                return;
            }

            // Update the session client-side so changes reflect immediately
            await update({
                name: profileName.trim(),
            });

            addToast(data.message || "Profile updated successfully");
            setProfileChanges(false);
        } catch (error) {
            console.error("Error:", error);
            addToast("Something went wrong", "error");
        } finally {
            setLoading(false);
        }
    };

    const handleChangePassword = async () => {
        if (!currentPassword || !newPassword || !confirmPassword) {
            addToast("All fields are required", "error");
            return;
        }

        if (newPassword !== confirmPassword) {
            addToast("New passwords do not match", "error");
            return;
        }

        if (newPassword.length < 6) {
            addToast("Password must be at least 6 characters", "error");
            return;
        }

        setLoading(true);
        try {
            const res = await fetch("/api/user/change-password", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    currentPassword,
                    newPassword,
                    confirmPassword,
                }),
            });

            const data = await res.json();

            if (!res.ok) {
                addToast(data.error || "Failed to change password", "error");
                return;
            }

            addToast(data.message || "Password changed successfully");
            setCurrentPassword("");
            setNewPassword("");
            setConfirmPassword("");
        } catch (error) {
            console.error("Error:", error);
            addToast("Something went wrong");
        } finally {
            setLoading(false);
        }
    };

    if (status === "loading") {
        return (
            <div className="min-h-screen bg-[#faf9f9] font-sans">
                <header className="bg-white sticky top-0 z-50 shadow-sm">
                    <div className="max-w-md mx-auto px-4 py-4 flex items-center justify-between">
                        <button onClick={() => router.back()} className="p-2 rounded-full hover:bg-slate-100 transition-colors text-slate-700">
                            <ArrowLeft size={22} strokeWidth={2} />
                        </button>
                        <h1 className="text-base font-bold tracking-tight text-slate-900">Settings</h1>
                        <div className="w-10"></div>
                    </div>
                </header>
                <div className="max-w-md mx-auto px-4 py-8">
                    <div className="animate-pulse space-y-4">
                        <div className="h-12 bg-slate-200 rounded-xl"></div>
                        <div className="h-40 bg-slate-200 rounded-xl"></div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#faf9f9] font-sans text-slate-800 pb-20">
            {/* Header */}
            <header className="bg-white sticky top-0 z-50 shadow-sm">
                <div className="max-w-md mx-auto px-4 py-4 flex items-center justify-between">
                    <button onClick={() => router.back()} className="p-2 rounded-full hover:bg-slate-100 transition-colors text-slate-700">
                        <ArrowLeft size={22} strokeWidth={2} />
                    </button>
                    <h1 className="text-base font-bold tracking-tight text-slate-900">Settings</h1>
                    <div className="w-10"></div>
                </div>
            </header>

            <div className="max-w-md mx-auto px-4 pt-6">
                {/* Tabs */}
                <div className="flex gap-2 mb-6">
                    <button
                        onClick={() => setActiveTab("profile")}
                        className={`flex-1 py-3 px-4 rounded-xl font-semibold text-sm transition-all ${
                            activeTab === "profile"
                                ? "bg-[#f15286] text-white shadow-md"
                                : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-50"
                        }`}
                    >
                        Profile
                    </button>
                    <button
                        onClick={() => setActiveTab("password")}
                        className={`flex-1 py-3 px-4 rounded-xl font-semibold text-sm transition-all ${
                            activeTab === "password"
                                ? "bg-[#f15286] text-white shadow-md"
                                : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-50"
                        }`}
                    >
                        Password
                    </button>
                </div>

                {/* Profile Tab */}
                {activeTab === "profile" && (
                    <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 space-y-5">
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase tracking-[0.1em] mb-2">
                                Full Name
                            </label>
                            <input
                                type="text"
                                value={profileName}
                                onChange={(e) => setProfileName(e.target.value)}
                                placeholder="Enter your full name"
                                className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#f15286] focus:border-transparent transition-all"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase tracking-[0.1em] mb-2">
                                Email (Read-only)
                            </label>
                            <input
                                type="email"
                                value={session?.user?.email || ""}
                                disabled
                                className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50 text-slate-500 cursor-not-allowed"
                            />
                        </div>

                        <button
                            onClick={handleSaveProfile}
                            disabled={!profileChanges || loading}
                            className="w-full bg-[#f15286] text-white font-bold py-3 rounded-xl hover:bg-[#d83f70] disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-md hover:shadow-lg hover:-translate-y-0.5"
                        >
                            {loading ? "Saving..." : "Save Changes"}
                        </button>
                    </div>
                )}

                {/* Password Tab */}
                {activeTab === "password" && (
                    <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 space-y-5">
                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase tracking-[0.1em] mb-2">
                                Current Password
                            </label>
                            <div className="relative">
                                <input
                                    type={showCurrentPassword ? "text" : "password"}
                                    value={currentPassword}
                                    onChange={(e) => setCurrentPassword(e.target.value)}
                                    placeholder="Enter your current password"
                                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#f15286] focus:border-transparent transition-all pr-10"
                                />
                                <button
                                    onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                                >
                                    {showCurrentPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase tracking-[0.1em] mb-2">
                                New Password
                            </label>
                            <div className="relative">
                                <input
                                    type={showNewPassword ? "text" : "password"}
                                    value={newPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    placeholder="Enter new password (min 6 characters)"
                                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#f15286] focus:border-transparent transition-all pr-10"
                                />
                                <button
                                    onClick={() => setShowNewPassword(!showNewPassword)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                                >
                                    {showNewPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-slate-500 uppercase tracking-[0.1em] mb-2">
                                Confirm New Password
                            </label>
                            <div className="relative">
                                <input
                                    type={showConfirmPassword ? "text" : "password"}
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    placeholder="Confirm your new password"
                                    className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#f15286] focus:border-transparent transition-all pr-10"
                                />
                                <button
                                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                                >
                                    {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                        </div>

                        <button
                            onClick={handleChangePassword}
                            disabled={loading}
                            className="w-full bg-[#f15286] text-white font-bold py-3 rounded-xl hover:bg-[#d83f70] disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-md hover:shadow-lg hover:-translate-y-0.5"
                        >
                            {loading ? "Changing..." : "Change Password"}
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
