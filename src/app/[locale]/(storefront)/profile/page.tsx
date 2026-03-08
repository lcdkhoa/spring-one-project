"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import {
  Camera,
  Mail,
  AtSign,
  Phone,
  Shield,
  KeyRound,
  Eye,
  EyeOff,
  ChevronDown,
  MapPin,
  Plus,
  Pencil,
  Trash2,
  Star,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loading } from "@/components/ui/loading";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { useAuthStore } from "@/store/useAuthStore";
import { fetchApi } from "@/lib/api";
import { getImageUrl } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useRouter } from "@/i18n/routing";

// ── Types ─────────────────────────────────────────────────────────────────────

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
  role?: { id: string; code: string; name: string };
  createdAt: string;
}

interface AddressData {
  id: string;
  userId: string;
  recipientName: string;
  phone: string;
  addressLine: string;
  district: string | null;
  province: string | null;
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
}

interface AddressFormState {
  recipientName: string;
  phone: string;
  addressLine: string;
  district: string;
  province: string;
  isDefault: boolean;
}

const EMPTY_ADDRESS_FORM: AddressFormState = {
  recipientName: "",
  phone: "",
  addressLine: "",
  district: "",
  province: "",
  isDefault: false,
};

const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];
const MAX_AVATAR_MB = 5;

// ── Collapsible section wrapper ───────────────────────────────────────────────

function CollapsibleCard({
  title,
  icon: Icon,
  defaultOpen = true,
  headerRight,
  children,
}: {
  title: string;
  icon: React.ElementType;
  defaultOpen?: boolean;
  headerRight?: React.ReactNode;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100/50 overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center justify-between px-6 py-4 hover:bg-gray-50/50 transition-colors"
      >
        <div className="flex items-center gap-2">
          <Icon className="h-4 w-4 text-gray-400" />
          <span className="text-sm font-semibold text-gray-700">{title}</span>
        </div>
        <div className="flex items-center gap-3" onClick={(e) => e.stopPropagation()}>
          {headerRight}
          <ChevronDown
            className={cn(
              "h-4 w-4 text-gray-400 transition-transform duration-200",
              open && "rotate-180"
            )}
          />
        </div>
      </button>

      {open && (
        <>
          <Separator />
          <div className="px-6 py-5">{children}</div>
        </>
      )}
    </div>
  );
}

// ── Main component ─────────────────────────────────────────────────────────────

export default function ProfilePage() {
  const t = useTranslations("Profile");
  const router = useRouter();
  const { isAuthenticated, user, setAuth } = useAuthStore();

  // ── Core state ──────────────────────────────────────────────────────────────
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // ── Profile info form ───────────────────────────────────────────────────────
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [gender, setGender] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  // ── Avatar ──────────────────────────────────────────────────────────────────
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // ── Password form ────────────────────────────────────────────────────────────
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [showCurrentPw, setShowCurrentPw] = useState(false);
  const [showNewPw, setShowNewPw] = useState(false);
  const [showConfirmPw, setShowConfirmPw] = useState(false);

  // ── Addresses ───────────────────────────────────────────────────────────────
  const [addresses, setAddresses] = useState<AddressData[]>([]);
  const [isAddressDialogOpen, setIsAddressDialogOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState<AddressData | null>(null);
  const [addressForm, setAddressForm] = useState<AddressFormState>(EMPTY_ADDRESS_FORM);
  const [isSavingAddress, setIsSavingAddress] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [isDeletingAddress, setIsDeletingAddress] = useState(false);
  const [settingDefaultId, setSettingDefaultId] = useState<string | null>(null);

  // ── Data loading ─────────────────────────────────────────────────────────────

  const loadData = useCallback(async () => {
    try {
      setIsLoading(true);
      const [profileRes, addressesRes] = await Promise.all([
        fetchApi<{ data: ProfileData }>("/api/users/profile"),
        fetchApi<{ data: AddressData[] }>("/api/user-addresses"),
      ]);
      setProfile(profileRes.data);
      setFirstName(profileRes.data.firstName ?? "");
      setLastName(profileRes.data.lastName ?? "");
      setPhone(profileRes.data.phone ?? "");
      setGender(profileRes.data.gender ?? "");
      setAddresses(addressesRes.data);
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
    loadData();
  }, [isAuthenticated, loadData, router]);

  // ── Profile info handler ──────────────────────────────────────────────────────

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
      if (user) {
        setAuth({
          ...user,
          firstName: res.data.firstName ?? "",
          lastName: res.data.lastName ?? "",
        });
      }
      toast.success(t("toast.updateSuccess"));
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : t("toast.updateError"));
    } finally {
      setIsSaving(false);
    }
  };

  // ── Avatar handlers ──────────────────────────────────────────────────────────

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
      // which breaks the multipart/form-data boundary required for file uploads.
      const response = await fetch("/api/users/profile/upload-avatar", {
        method: "POST",
        body: formData,
      });

      const json = await response.json();
      if (!response.ok) throw new Error(json?.error || "Upload failed");

      const newAvatarUrl = (json as { data: { avatarUrl: string } }).data.avatarUrl;
      setProfile((prev) => (prev ? { ...prev, avatarUrl: newAvatarUrl } : prev));
      if (user) setAuth({ ...user, avatarUrl: newAvatarUrl });
      toast.success(t("toast.avatarSuccess"));
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : t("toast.avatarError"));
    } finally {
      setIsUploadingAvatar(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  // ── Password handler ─────────────────────────────────────────────────────────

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
      toast.error(err instanceof Error ? err.message : t("toast.passwordError"));
    } finally {
      setIsChangingPassword(false);
    }
  };

  // ── Address handlers ─────────────────────────────────────────────────────────

  const openAddressDialog = (address: AddressData | null = null) => {
    setEditingAddress(address);
    setAddressForm(
      address
        ? {
            recipientName: address.recipientName,
            phone: address.phone,
            addressLine: address.addressLine,
            district: address.district ?? "",
            province: address.province ?? "",
            isDefault: address.isDefault,
          }
        : EMPTY_ADDRESS_FORM
    );
    setIsAddressDialogOpen(true);
  };

  const closeAddressDialog = () => {
    setIsAddressDialogOpen(false);
    setEditingAddress(null);
  };

  const handleSaveAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingAddress(true);

    const payload = {
      ...addressForm,
      district: addressForm.district.trim() || null,
      province: addressForm.province.trim() || null,
    };

    try {
      if (editingAddress) {
        const res = await fetchApi<{ data: AddressData }>(
          `/api/user-addresses/${editingAddress.id}`,
          { method: "PATCH", data: payload }
        );
        setAddresses((prev) =>
          prev.map((a) => {
            if (payload.isDefault && a.id !== editingAddress.id) {
              return { ...a, isDefault: false };
            }
            return a.id === editingAddress.id ? res.data : a;
          })
        );
        toast.success(t("toast.addressUpdateSuccess"));
      } else {
        const res = await fetchApi<{ data: AddressData }>("/api/user-addresses", {
          method: "POST",
          data: payload,
        });
        setAddresses((prev) => {
          const updated = payload.isDefault
            ? prev.map((a) => ({ ...a, isDefault: false }))
            : [...prev];
          return [...updated, res.data];
        });
        toast.success(t("toast.addressAddSuccess"));
      }
      closeAddressDialog();
    } catch (err: unknown) {
      const fallback = editingAddress
        ? t("toast.addressUpdateError")
        : t("toast.addressAddError");
      toast.error(err instanceof Error ? err.message : fallback);
    } finally {
      setIsSavingAddress(false);
    }
  };

  const handleDeleteAddress = async (id: string) => {
    setIsDeletingAddress(true);
    try {
      await fetchApi(`/api/user-addresses/${id}`, { method: "DELETE" });
      setAddresses((prev) => prev.filter((a) => a.id !== id));
      setConfirmDeleteId(null);
      toast.success(t("toast.addressDeleteSuccess"));
    } catch {
      toast.error(t("toast.addressDeleteError"));
    } finally {
      setIsDeletingAddress(false);
    }
  };

  const handleSetDefault = async (id: string) => {
    setSettingDefaultId(id);
    try {
      await fetchApi(`/api/user-addresses/${id}`, {
        method: "PATCH",
        data: { isDefault: true },
      });
      setAddresses((prev) => prev.map((a) => ({ ...a, isDefault: a.id === id })));
      toast.success(t("toast.addressSetDefaultSuccess"));
    } catch {
      toast.error(t("toast.addressSetDefaultError"));
    } finally {
      setSettingDefaultId(null);
    }
  };

  // ── Guards ───────────────────────────────────────────────────────────────────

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

  const selectClass = cn(
    "border-input h-9 w-full rounded-md border bg-transparent px-3 py-1 text-sm shadow-xs",
    "transition-[color,box-shadow] outline-none",
    "focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]",
    "disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50"
  );

  // ── Render ───────────────────────────────────────────────────────────────────

  return (
    <div className="container mx-auto px-4 py-8 min-h-screen max-w-4xl">
      <h1 className="text-2xl md:text-3xl font-bold text-gray-900 text-center mb-8 italic">
        {t("title")}
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* ── Left: Avatar card ─────────────────────────────────────────────── */}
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
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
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
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploadingAvatar}
              className="w-full text-[#186BA3] border-[#186BA3]/30 hover:bg-[#186BA3]/5"
            >
              <Camera className="h-4 w-4 mr-2" />
              {isUploadingAvatar ? t("uploadingAvatar") : t("uploadAvatar")}
            </Button>

            <p className="text-xs text-muted-foreground text-center">{t("avatarHint")}</p>

            <Separator />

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

        {/* ── Right: Collapsible sections ───────────────────────────────────── */}
        <div className="md:col-span-2 space-y-4">

          {/* ── Personal Info ─────────────────────────────────────────────── */}
          <CollapsibleCard title={t("infoSection")} icon={AtSign} defaultOpen>
            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label htmlFor="lastName" className="text-sm font-medium leading-none text-gray-700">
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
                <div className="space-y-2">
                  <label htmlFor="firstName" className="text-sm font-medium leading-none text-gray-700">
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

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label htmlFor="phone" className="text-sm font-medium leading-none text-gray-700">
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
                <div className="space-y-2">
                  <label htmlFor="gender" className="text-sm font-medium leading-none text-gray-700">
                    {t("gender")}
                  </label>
                  <select
                    id="gender"
                    value={gender}
                    onChange={(e) => setGender(e.target.value)}
                    disabled={isSaving}
                    className={cn(selectClass, !gender && "text-muted-foreground")}
                  >
                    <option value="">{t("genderPlaceholder")}</option>
                    <option value="M">{t("genderM")}</option>
                    <option value="F">{t("genderF")}</option>
                    <option value="O">{t("genderO")}</option>
                  </select>
                </div>
              </div>

              <Separator />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium leading-none text-gray-400">
                    <AtSign className="inline h-3.5 w-3.5 mr-1" />
                    {t("username")}
                  </label>
                  <Input value={profile.username} readOnly disabled className="bg-gray-50 text-gray-400" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium leading-none text-gray-400">
                    <Mail className="inline h-3.5 w-3.5 mr-1" />
                    {t("email")}
                  </label>
                  <Input value={profile.email} readOnly disabled className="bg-gray-50 text-gray-400" />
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
          </CollapsibleCard>

          {/* ── Address Book ──────────────────────────────────────────────── */}
          <CollapsibleCard
            title={`${t("addressSection")}${addresses.length > 0 ? ` (${addresses.length})` : ""}`}
            icon={MapPin}
            defaultOpen
          >
            {addresses.length === 0 ? (
              <div className="flex flex-col items-center gap-3 py-6 text-center">
                <MapPin className="h-10 w-10 text-gray-200" />
                <p className="text-sm text-muted-foreground">{t("noAddresses")}</p>
                <Button
                  type="button"
                  size="sm"
                  onClick={() => openAddressDialog()}
                  className="bg-[#186BA3] hover:bg-[#186BA3]/90 text-white"
                >
                  <Plus className="h-4 w-4 mr-1" />
                  {t("addAddress")}
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                {addresses.map((addr) => (
                  <div
                    key={addr.id}
                    className="rounded-xl border border-gray-100 bg-gray-50/50 p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1 min-w-0">
                        {addr.isDefault && (
                          <Badge
                            variant="outline"
                            className="mb-1 bg-[#186BA3]/5 text-[#186BA3] border-[#186BA3]/20 text-xs"
                          >
                            <Star className="h-3 w-3 mr-1 fill-[#186BA3]" />
                            {t("defaultBadge")}
                          </Badge>
                        )}
                        <p className="text-sm font-semibold text-gray-800">
                          {addr.recipientName}
                          <span className="font-normal text-gray-500 ml-2">·</span>
                          <span className="font-normal text-gray-500 ml-2">{addr.phone}</span>
                        </p>
                        <p className="text-sm text-gray-600 break-words">
                          {[addr.addressLine, addr.district, addr.province]
                            .filter(Boolean)
                            .join(", ")}
                        </p>
                      </div>

                      {/* Action buttons */}
                      <div className="flex items-center gap-1 shrink-0">
                        {!addr.isDefault && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => handleSetDefault(addr.id)}
                            disabled={settingDefaultId === addr.id}
                            className="h-7 px-2 text-gray-400 hover:text-[#186BA3] hover:bg-[#186BA3]/5"
                            title={t("setDefault")}
                          >
                            {settingDefaultId === addr.id ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <Star className="h-3.5 w-3.5" />
                            )}
                          </Button>
                        )}
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => openAddressDialog(addr)}
                          className="h-7 px-2 text-gray-400 hover:text-gray-700"
                          title={t("editAddress")}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() =>
                            confirmDeleteId === addr.id
                              ? setConfirmDeleteId(null)
                              : setConfirmDeleteId(addr.id)
                          }
                          className="h-7 px-2 text-gray-400 hover:text-red-500 hover:bg-red-50"
                          title={t("confirmDeleteYes")}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>

                    {/* Inline delete confirmation */}
                    {confirmDeleteId === addr.id && (
                      <div className="mt-3 flex items-center justify-between bg-red-50 border border-red-100 rounded-lg px-3 py-2">
                        <span className="text-xs text-red-600 font-medium">
                          {t("confirmDelete")}
                        </span>
                        <div className="flex items-center gap-2">
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            onClick={() => setConfirmDeleteId(null)}
                            disabled={isDeletingAddress}
                            className="h-6 px-2 text-xs text-gray-500"
                          >
                            {t("confirmDeleteNo")}
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            onClick={() => handleDeleteAddress(addr.id)}
                            disabled={isDeletingAddress}
                            className="h-6 px-2 text-xs bg-red-500 hover:bg-red-600 text-white"
                          >
                            {isDeletingAddress ? (
                              <Loader2 className="h-3 w-3 animate-spin" />
                            ) : (
                              t("confirmDeleteYes")
                            )}
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                ))}

                {/* Add address button — bottom of list */}
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => openAddressDialog()}
                  className="w-full mt-1 text-[#186BA3] border-[#186BA3]/30 hover:bg-[#186BA3]/5 border-dashed"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  {t("addAddress")}
                </Button>
              </div>
            )}
          </CollapsibleCard>

          {/* ── Change Password ───────────────────────────────────────────── */}
          <CollapsibleCard title={t("passwordSection")} icon={KeyRound} defaultOpen={false}>
            <form onSubmit={handleChangePassword} className="space-y-4">
              {(
                [
                  {
                    id: "currentPassword",
                    label: t("currentPassword"),
                    value: currentPassword,
                    onChange: setCurrentPassword,
                    placeholder: t("currentPasswordPlaceholder"),
                    show: showCurrentPw,
                    toggle: () => setShowCurrentPw((v) => !v),
                    minLength: 1,
                  },
                  {
                    id: "newPassword",
                    label: t("newPassword"),
                    value: newPassword,
                    onChange: setNewPassword,
                    placeholder: t("newPasswordPlaceholder"),
                    show: showNewPw,
                    toggle: () => setShowNewPw((v) => !v),
                    minLength: 6,
                  },
                  {
                    id: "confirmPassword",
                    label: t("confirmPassword"),
                    value: confirmPassword,
                    onChange: setConfirmPassword,
                    placeholder: t("confirmPasswordPlaceholder"),
                    show: showConfirmPw,
                    toggle: () => setShowConfirmPw((v) => !v),
                    minLength: 6,
                  },
                ] as const
              ).map((field) => (
                <div key={field.id} className="space-y-2">
                  <label htmlFor={field.id} className="text-sm font-medium leading-none text-gray-700">
                    {field.label}
                  </label>
                  <div className="relative">
                    <Input
                      id={field.id}
                      type={field.show ? "text" : "password"}
                      value={field.value}
                      onChange={(e) => field.onChange(e.target.value)}
                      placeholder={field.placeholder}
                      minLength={field.minLength}
                      maxLength={128}
                      disabled={isChangingPassword}
                      required
                      className="pr-10"
                    />
                    <button
                      type="button"
                      onClick={field.toggle}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                      tabIndex={-1}
                    >
                      {field.show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
              ))}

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
          </CollapsibleCard>
        </div>
      </div>

      {/* ── Address form dialog ──────────────────────────────────────────────── */}
      <Dialog open={isAddressDialogOpen} onOpenChange={(open) => !open && closeAddressDialog()}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editingAddress ? t("editAddress") : t("addAddress")}
            </DialogTitle>
          </DialogHeader>

          <form id="address-form" onSubmit={handleSaveAddress} className="space-y-4 py-2">
            <div className="space-y-2">
              <label htmlFor="addrRecipient" className="text-sm font-medium leading-none text-gray-700">
                {t("recipientName")} <span className="text-red-500">*</span>
              </label>
              <Input
                id="addrRecipient"
                value={addressForm.recipientName}
                onChange={(e) => setAddressForm((p) => ({ ...p, recipientName: e.target.value }))}
                placeholder={t("recipientNamePlaceholder")}
                maxLength={100}
                required
                disabled={isSavingAddress}
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="addrPhone" className="text-sm font-medium leading-none text-gray-700">
                {t("addressPhone")} <span className="text-red-500">*</span>
              </label>
              <Input
                id="addrPhone"
                type="tel"
                value={addressForm.phone}
                onChange={(e) => setAddressForm((p) => ({ ...p, phone: e.target.value }))}
                placeholder={t("addressPhonePlaceholder")}
                maxLength={20}
                required
                disabled={isSavingAddress}
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="addrLine" className="text-sm font-medium leading-none text-gray-700">
                {t("addressLine")} <span className="text-red-500">*</span>
              </label>
              <Input
                id="addrLine"
                value={addressForm.addressLine}
                onChange={(e) => setAddressForm((p) => ({ ...p, addressLine: e.target.value }))}
                placeholder={t("addressLinePlaceholder")}
                required
                disabled={isSavingAddress}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <label htmlFor="addrDistrict" className="text-sm font-medium leading-none text-gray-700">
                  {t("district")}
                </label>
                <Input
                  id="addrDistrict"
                  value={addressForm.district}
                  onChange={(e) => setAddressForm((p) => ({ ...p, district: e.target.value }))}
                  placeholder={t("districtPlaceholder")}
                  maxLength={100}
                  disabled={isSavingAddress}
                />
              </div>
              <div className="space-y-2">
                <label htmlFor="addrProvince" className="text-sm font-medium leading-none text-gray-700">
                  {t("province")}
                </label>
                <Input
                  id="addrProvince"
                  value={addressForm.province}
                  onChange={(e) => setAddressForm((p) => ({ ...p, province: e.target.value }))}
                  placeholder={t("provincePlaceholder")}
                  maxLength={100}
                  disabled={isSavingAddress}
                />
              </div>
            </div>

            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={addressForm.isDefault}
                onChange={(e) => setAddressForm((p) => ({ ...p, isDefault: e.target.checked }))}
                disabled={isSavingAddress || (editingAddress?.isDefault ?? false)}
                className="h-4 w-4 rounded border-gray-300 accent-[#186BA3]"
              />
              <span className="text-sm text-gray-700">{t("setAsDefault")}</span>
            </label>
          </form>

          <DialogFooter className="gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={closeAddressDialog}
              disabled={isSavingAddress}
            >
              {t("confirmDeleteNo")}
            </Button>
            <Button
              type="submit"
              form="address-form"
              disabled={isSavingAddress}
              className="bg-[#186BA3] hover:bg-[#186BA3]/90 text-white"
            >
              {isSavingAddress ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  {t("saving")}
                </>
              ) : (
                t("save")
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
