"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import {
  User,
  Camera,
  Mail,
  AtSign,
  Phone,
  Shield,
  KeyRound,
  Eye,
  EyeOff,
} from "lucide-react";
import { toast } from "sonner";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loading } from "@/components/ui/loading";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useAuthStore } from "@/store/useAuthStore";
import { fetchApi } from "@/lib/api";
import { getImageUrl } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useRouter } from "@/i18n/routing";

interface ProfileData {
  id: string;
  username: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
  gender: string | null;
  phone: string | null;
  avatarUrl: string | null;
  isActive: boolean;
  role: { id: string; code: string; name: string };
  createdAt: string;
}

const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const MAX_AVATAR_MB = 5;

export default function ProfilePage() {
  const t = useTranslations("Profile");
  const router = useRouter();
  const { isAuthenticated, user, setAuth } = useAuthStore();

  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Profile form state
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [gender, setGender] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  // Avatar state
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Password form state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [showCurrentPw, setShowCurrentPw] = useState(false);
  const [showNewPw, setShowNewPw] = useState(false);
  const [showConfirmPw, setShowConfirmPw] = useState(false);

  const loadProfile = useCallback(async () => {
    try {
      setIsLoading(true);
      const res = await fetchApi<{ data: ProfileData }>("/api/users/profile");
      setProfile(res.data);
      setFirstName(res.data.firstName ?? "");
      setLastName(res.data.lastName ?? "");
      setPhone(res.data.phone ?? "");
      setGender(res.data.gender ?? "");
    } catch {
      toast.error(t("toast.loadError"));
    } finally {
      setIsLoading(false);
    }
  }, [t]);

  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/login");
      return;
    }
    loadProfile();
  }, [isAuthenticated, loadProfile, router]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const res = await fetchApi<{ data: ProfileData }>("/api/users/profile", {
        method: "PATCH",
        data: {
          firstName: firstName.trim() || null,
          lastName: lastName.trim() || null,
          phone: phone.trim() || null,
          gender: gender || null,
        },
      });
      setProfile(res.data);

      // Sync Zustand store with updated fields
      if (user) {
        setAuth({
          ...user,
          firstName: res.data.firstName ?? "",
          lastName: res.data.lastName ?? "",
        });
      }

      toast.success(t("toast.updateSuccess"));
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : t("toast.updateError");
      toast.error(msg);
    } finally {
      setIsSaving(false);
    }
  };

  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      toast.error(t("toast.avatarTypeError"));
      return;
    }
    if (file.size > MAX_AVATAR_MB * 1024 * 1024) {
      toast.error(t("toast.avatarSizeError"));
      return;
    }

    setIsUploadingAvatar(true);
    try {
      const formData = new FormData();
      formData.append("avatar", file);

      // Use native fetch — fetchApi always injects Content-Type: application/json,
      // which breaks multipart/form-data boundary required for file uploads.
      const response = await fetch("/api/users/profile/upload-avatar", {
        method: "POST",
        body: formData,
      });

      const json = await response.json();
      if (!response.ok) {
        throw new Error(json?.error || "Upload failed");
      }

      const newAvatarUrl = (json as { data: { avatarUrl: string } }).data.avatarUrl;
      setProfile((prev) => prev ? { ...prev, avatarUrl: newAvatarUrl } : prev);

      // Sync Zustand store
      if (user) {
        setAuth({ ...user, avatarUrl: newAvatarUrl });
      }

      toast.success(t("toast.avatarSuccess"));
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : t("toast.avatarError");
      toast.error(msg);
    } finally {
      setIsUploadingAvatar(false);
      // Reset file input so the same file can be selected again
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();

    if (newPassword !== confirmPassword) {
      toast.error(t("toast.passwordMismatch"));
      return;
    }

    setIsChangingPassword(true);
    try {
      await fetchApi("/api/users/profile/change-password", {
        method: "PATCH",
        data: { currentPassword, newPassword, confirmPassword },
      });
      toast.success(t("toast.passwordSuccess"));
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : t("toast.passwordError");
      toast.error(msg);
    } finally {
      setIsChangingPassword(false);
    }
  };

  if (!isAuthenticated) return null;

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-16 min-h-screen flex justify-center items-center">
        <Loading size="lg" showText />
      </div>
    );
  }

  if (!profile) return null;

  const initials = profile.firstName
    ? profile.firstName.charAt(0).toUpperCase()
    : profile.username.charAt(0).toUpperCase();

  const avatarSrc = profile.avatarUrl
    ? getImageUrl(profile.avatarUrl, { width: 200 })
    : "";

  return (
    <div className="container mx-auto px-4 py-8 min-h-screen max-w-4xl">
      <h1 className="text-2xl md:text-3xl font-bold text-gray-900 text-center mb-8 italic">
        {t("title")}
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Avatar Card */}
        <div className="md:col-span-1">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100/50 p-6 flex flex-col items-center gap-4">
            <p className="text-sm font-semibold text-gray-700 self-start">
              {t("avatarSection")}
            </p>

            <div className="relative group">
              <Avatar className="h-28 w-28 ring-4 ring-gray-100">
                <AvatarImage src={avatarSrc} alt={profile.username} />
                <AvatarFallback className="text-3xl font-bold bg-[#186BA3]/10 text-[#186BA3]">
                  {initials}
                </AvatarFallback>
              </Avatar>

              {/* Overlay on hover */}
              <button
                type="button"
                onClick={handleAvatarClick}
                disabled={isUploadingAvatar}
                className="absolute inset-0 rounded-full bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 disabled:cursor-not-allowed"
                aria-label={t("uploadAvatar")}
              >
                <Camera className="h-7 w-7 text-white" />
              </button>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              className="hidden"
              onChange={handleAvatarChange}
            />

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleAvatarClick}
              disabled={isUploadingAvatar}
              className="w-full text-[#186BA3] border-[#186BA3]/30 hover:bg-[#186BA3]/5"
            >
              <Camera className="h-4 w-4 mr-2" />
              {isUploadingAvatar ? t("uploadingAvatar") : t("uploadAvatar")}
            </Button>

            <p className="text-xs text-muted-foreground text-center">
              {t("avatarHint")}
            </p>

            <Separator />

            {/* User identity summary */}
            <div className="w-full space-y-2 text-sm">
              <div className="flex items-center gap-2 text-gray-600">
                <AtSign className="h-4 w-4 shrink-0 text-gray-400" />
                <span className="font-medium truncate">{profile.username}</span>
              </div>
              <div className="flex items-center gap-2 text-gray-600">
                <Mail className="h-4 w-4 shrink-0 text-gray-400" />
                <span className="truncate">{profile.email}</span>
              </div>
              <div className="flex items-center gap-2 text-gray-600">
                <Shield className="h-4 w-4 shrink-0 text-gray-400" />
                <span>{t(`role.${profile.role?.code ?? "user"}`)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right column */}
        <div className="md:col-span-2 space-y-6">
          {/* Personal Info Card */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100/50 p-6">
            <p className="text-sm font-semibold text-gray-700 mb-5">
              {t("infoSection")}
            </p>

            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Last Name */}
                <div className="space-y-2">
                  <label
                    htmlFor="lastName"
                    className="text-sm font-medium leading-none text-gray-700"
                  >
                    {t("lastName")}
                  </label>
                  <Input
                    id="lastName"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder={t("lastNamePlaceholder")}
                    maxLength={50}
                    disabled={isSaving}
                  />
                </div>

                {/* First Name */}
                <div className="space-y-2">
                  <label
                    htmlFor="firstName"
                    className="text-sm font-medium leading-none text-gray-700"
                  >
                    {t("firstName")}
                  </label>
                  <Input
                    id="firstName"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder={t("firstNamePlaceholder")}
                    maxLength={50}
                    disabled={isSaving}
                  />
                </div>
              </div>

              {/* Phone */}
              <div className="space-y-2">
                <label
                  htmlFor="phone"
                  className="text-sm font-medium leading-none text-gray-700"
                >
                  <Phone className="inline h-3.5 w-3.5 mr-1 text-gray-400" />
                  {t("phone")}
                </label>
                <Input
                  id="phone"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder={t("phonePlaceholder")}
                  maxLength={20}
                  disabled={isSaving}
                />
              </div>

              {/* Gender */}
              <div className="space-y-2">
                <label
                  htmlFor="gender"
                  className="text-sm font-medium leading-none text-gray-700"
                >
                  {t("gender")}
                </label>
                <select
                  id="gender"
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  disabled={isSaving}
                  className={cn(
                    "border-input h-9 w-full rounded-md border bg-transparent px-3 py-1 text-sm shadow-xs transition-[color,box-shadow] outline-none",
                    "focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]",
                    "disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50",
                    !gender && "text-muted-foreground"
                  )}
                >
                  <option value="">{t("genderPlaceholder")}</option>
                  <option value="M">{t("genderM")}</option>
                  <option value="F">{t("genderF")}</option>
                  <option value="O">{t("genderO")}</option>
                </select>
              </div>

              <Separator />

              {/* Read-only fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium leading-none text-gray-500">
                    <AtSign className="inline h-3.5 w-3.5 mr-1" />
                    {t("username")}
                  </label>
                  <Input
                    value={profile.username}
                    readOnly
                    disabled
                    className="bg-gray-50 text-gray-500"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium leading-none text-gray-500">
                    <Mail className="inline h-3.5 w-3.5 mr-1" />
                    {t("email")}
                  </label>
                  <Input
                    value={profile.email}
                    readOnly
                    disabled
                    className="bg-gray-50 text-gray-500"
                  />
                </div>
              </div>

              <Button
                type="submit"
                disabled={isSaving}
                className="w-full bg-[#186BA3] hover:bg-[#186BA3]/90 text-white font-semibold"
              >
                {isSaving ? t("saving") : t("save")}
              </Button>
            </form>
          </div>

          {/* Change Password Card */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100/50 p-6">
            <div className="flex items-center gap-2 mb-5">
              <KeyRound className="h-4 w-4 text-gray-400" />
              <p className="text-sm font-semibold text-gray-700">
                {t("passwordSection")}
              </p>
            </div>

            <form onSubmit={handleChangePassword} className="space-y-4">
              {/* Current Password */}
              <div className="space-y-2">
                <label
                  htmlFor="currentPassword"
                  className="text-sm font-medium leading-none text-gray-700"
                >
                  {t("currentPassword")}
                </label>
                <div className="relative">
                  <Input
                    id="currentPassword"
                    type={showCurrentPw ? "text" : "password"}
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder={t("currentPasswordPlaceholder")}
                    disabled={isChangingPassword}
                    required
                    className="pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrentPw((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    tabIndex={-1}
                  >
                    {showCurrentPw ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              {/* New Password */}
              <div className="space-y-2">
                <label
                  htmlFor="newPassword"
                  className="text-sm font-medium leading-none text-gray-700"
                >
                  {t("newPassword")}
                </label>
                <div className="relative">
                  <Input
                    id="newPassword"
                    type={showNewPw ? "text" : "password"}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder={t("newPasswordPlaceholder")}
                    minLength={6}
                    maxLength={128}
                    disabled={isChangingPassword}
                    required
                    className="pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPw((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    tabIndex={-1}
                  >
                    {showNewPw ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              {/* Confirm Password */}
              <div className="space-y-2">
                <label
                  htmlFor="confirmPassword"
                  className="text-sm font-medium leading-none text-gray-700"
                >
                  {t("confirmPassword")}
                </label>
                <div className="relative">
                  <Input
                    id="confirmPassword"
                    type={showConfirmPw ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder={t("confirmPasswordPlaceholder")}
                    minLength={6}
                    maxLength={128}
                    disabled={isChangingPassword}
                    required
                    className="pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPw((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    tabIndex={-1}
                  >
                    {showConfirmPw ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <Button
                type="submit"
                variant="outline"
                disabled={isChangingPassword}
                className="w-full text-[#186BA3] border-[#186BA3]/30 hover:bg-[#186BA3]/5 font-semibold"
              >
                <KeyRound className="h-4 w-4 mr-2" />
                {isChangingPassword ? t("changingPassword") : t("changePassword")}
              </Button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
