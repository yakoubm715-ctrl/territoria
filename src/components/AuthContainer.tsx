/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import {
  Compass,
  ArrowRight,
  Globe,
  User,
  Mail,
  Lock,
  Building,
  Briefcase,
  Phone,
  Layout,
  Eye,
  EyeOff,
  Sparkles,
  Award
} from "lucide-react";
import { translations } from "../translations";
import { UserRole } from "../types";

interface AuthContainerProps {
  onAuthSuccess: (session: {
    username: string;
    role: UserRole;
    agency: string;
    lang: "fr" | "ar" | "en";
  }) => void;
}

export default function AuthContainer({ onAuthSuccess }: AuthContainerProps) {
  // Navigation Steps: "splash" | "language" | "login" | "register"
  const [step, setStep] = useState<"splash" | "language" | "login" | "register">("splash");
  const [lang, setLang] = useState<"fr" | "ar" | "en">("fr");
  const [showPassword, setShowPassword] = useState<boolean>(false);
  
  // Login form fields
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [rememberMe, setRememberMe] = useState<boolean>(true);

  // Register form fields
  const [firstName, setFirstName] = useState<string>("");
  const [lastName, setLastName] = useState<string>("");
  const [institution, setInstitution] = useState<string>("Ministère de la Culture - DCA");
  const [jobTitle, setJobTitle] = useState<string>("Inspecteur Supérieur de Béjaïa");
  const [phone, setPhone] = useState<string>("+213 (0) 34 21 00 00");
  const [selectedRole, setSelectedRole] = useState<UserRole>(UserRole.PLANNER);

  // Auto skip/navigate subtle transitions
  useEffect(() => {
    if (step === "splash") {
      const timer = setTimeout(() => {
        setStep("language");
      }, 4500); // Spend 4.5 seconds on visual intro
      return () => clearTimeout(timer);
    }
  }, [step]);

  const t = translations[lang];
  const isRTL = lang === "ar";

  const handleLanguageSelect = (selectedLang: "fr" | "ar" | "en") => {
    setLang(selectedLang);
    setStep("login");
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;

    // Authenticate with mock but rich parameters derived from credentials
    const extractedUser = email.split("@")[0];
    const username = extractedUser.charAt(0).toUpperCase() + extractedUser.slice(1);
    
    onAuthSuccess({
      username: username || "Dr. Arslan Mansour",
      role: UserRole.PLANNER,
      agency: "Bureau de Sauvegarde - Béjaïa",
      lang
    });
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName || !lastName || !email) return;

    onAuthSuccess({
      username: `${firstName} ${lastName}`,
      role: selectedRole,
      agency: institution || "APC Béjaïa",
      lang
    });
  };

  return (
    <div 
      className="min-h-screen flex items-center justify-center bg-radial from-slate-900 via-zinc-950 to-black text-slate-100 font-sans p-6 overflow-hidden relative"
      dir={isRTL ? "rtl" : "ltr"}
      id="territoria-identity-vault"
    >
      
      {/* Absolute Decorative Grid Backdrops */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#1f2937_1px,transparent_1px),linear-gradient(to_bottom,#1f2937_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] opacity-35"></div>

      <div className="absolute -top-40 -left-40 w-96 h-96 bg-[#2563EB]/10 rounded-full blur-3xl"></div>
      <div className="absolute -bottom-40 -right-40 w-96 h-96 bg-[#1F5E4E]/10 rounded-full blur-3xl"></div>

      {/* Primary Card Viewport */}
      <div className="relative w-full max-w-xl bg-slate-900/80 backdrop-blur-xl border border-slate-800 rounded-2xl p-8 shadow-2xl transition-all duration-700">
        
        {/* Step 1 – Splash Screen (Logo, Animated Introduction) */}
        {step === "splash" && (
          <div className="text-center py-12 px-4 space-y-8 flex flex-col items-center animate-fade-in" id="splash-module">
            
            {/* Spinning Geometric Icon */}
            <div className="relative">
              <div className="w-20 h-20 bg-gradient-to-tr from-[#2563EB] to-[#1E40AF] text-[#E6D8B6] rounded-2xl flex items-center justify-center shadow-lg animate-pulse relative z-10">
                <Compass className="h-11 w-11 rotate-45 text-[#E6D8B6] animate-spin" style={{ animationDuration: "12s" }} />
              </div>
              <div className="absolute inset-0 bg-[#2563EB]/40 rounded-2xl blur-xl animate-ping scale-75"></div>
            </div>

            <div className="space-y-3.5">
              <h1 className="text-4xl font-extrabold tracking-widest text-white font-sans">
                TERRITOR<span className="text-[#E6D8B6] font-serif italic font-medium">IA</span>
              </h1>
              
              <div className="h-[2px] w-16 bg-gradient-to-r from-transparent via-[#E6D8B6] to-transparent mx-auto"></div>

              <p className="text-sm font-semibold tracking-wide text-blue-400 font-mono uppercase bg-blue-950/40 py-1.5 px-4 rounded-full border border-blue-900/30 inline-block">
                {t.slogan}
              </p>
            </div>

            <div className="space-y-2 max-w-sm">
              <h3 className="text-xs text-slate-400 font-mono tracking-wider uppercase">
                {t.splashTitle}
              </h3>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                {t.splashSubtitle}
              </p>
            </div>

            {/* Manual Speed Bypass Button */}
            <button
              onClick={() => setStep("language")}
              className="bg-[#2563EB] hover:bg-[#1E40AF] text-white px-6 py-2.5 rounded-xl font-bold text-xs tracking-wider flex items-center gap-2 transition active:scale-95 group shadow-lg shadow-[#2563EB]/25"
            >
              <span>{t.enterButton}</span>
              <ArrowRight className="h-4 w-4 transform group-hover:translate-x-1.5 transition" />
            </button>

            {/* Tiny bottom badge */}
            <div className="text-[9px] font-mono text-slate-600 uppercase tracking-widest pt-4">
              BÉJAÏA SAFEGUARDED SECTOR • CASE STUDY V1.0 • OGEBC ALGERIA
            </div>
          </div>
        )}

        {/* Step 2 – Language Selection Screen */}
        {step === "language" && (
          <div className="space-y-6 text-center py-6" id="language-select-module">
            <div className="flex flex-col items-center gap-3">
              <div className="bg-[#2563EB]/10 p-3 rounded-full border border-[#2563EB]/20">
                <Globe className="h-8 w-8 text-[#2563EB]" />
              </div>
              <div>
                <h2 className="text-xl font-extrabold tracking-wide text-white">
                  {t.selectLanguage}
                </h2>
                <p className="text-xs text-slate-400 mt-1">
                  Adjust coordinate labels and regulations text
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3.5 max-w-sm mx-auto pt-4">
              <button
                onClick={() => handleLanguageSelect("fr")}
                className="group flex justify-between items-center bg-slate-800/50 hover:bg-slate-800 border-2 border-slate-700/60 hover:border-[#2563EB] p-4 rounded-xl text-left transition duration-200"
              >
                <div>
                  <p className="text-sm font-bold text-white group-hover:text-[#2563EB] transition">Français</p>
                  <p className="text-[10px] text-slate-400 mt-0.5">Règlement d'urbanisme officiel de la Médina</p>
                </div>
                <span className="text-[10px] text-slate-500 font-bold border border-slate-700 px-2 py-0.5 rounded uppercase font-mono group-hover:border-[#2563EB]/30 group-hover:text-white transition">FR (Default)</span>
              </button>

              <button
                onClick={() => handleLanguageSelect("ar")}
                className="group flex justify-between items-center bg-slate-800/50 hover:bg-slate-700/80 border-2 border-slate-750 border-slate-700/60 hover:border-[#2563EB] p-4 rounded-xl text-right transition duration-200"
                dir="rtl"
              >
                <div>
                  <p className="text-sm font-bold text-white group-hover:text-[#2563EB] transition">العربية</p>
                  <p className="text-[10px] text-slate-400 mt-0.5">النص التشريعي الدستوري لولاية بجاية</p>
                </div>
                <span className="text-[10px] text-slate-500 font-bold border border-slate-700 px-2 py-0.5 rounded uppercase font-mono group-hover:border-[#2563EB]/30 group-hover:text-white transition">AR (RTL)</span>
              </button>

              <button
                onClick={() => handleLanguageSelect("en")}
                className="group flex justify-between items-center bg-slate-800/50 hover:bg-slate-800 border-2 border-slate-700/60 hover:border-[#2563EB] p-4 rounded-xl text-left transition duration-200"
              >
                <div>
                  <p className="text-sm font-bold text-white group-hover:text-[#2563EB] transition">English</p>
                  <p className="text-[10px] text-slate-400 mt-0.5">{t.acIntlModel}</p>
                </div>
                <span className="text-[10px] text-slate-500 font-bold border border-slate-700 px-2 py-0.5 rounded uppercase font-mono group-hover:border-[#2563EB]/30 group-hover:text-white transition">EN (Global)</span>
              </button>
            </div>
          </div>
        )}

        {/* Step 3 – Login Screen */}
        {step === "login" && (
          <div className="space-y-6" id="login-module">
            
            <div className="text-center space-y-1">
              <h1 className="text-2xl font-black text-white flex items-center justify-center gap-2">
                <Compass className="h-6 w-6 text-[#2563EB]" />
                TERRITOR<span className="text-[#E6D8B6]">IA</span>
              </h1>
              <p className="text-xs text-slate-400">
                {t.splashTitle}
              </p>
            </div>

            <div className="bg-[#2563EB]/5 border border-[#2563EB]/25 rounded-xl p-3 text-center text-xs text-blue-300">
              💡 <strong>{t.acInstantAccess}</strong> Enter any email and password to log in instantly.
            </div>

            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                  <Mail className="h-3.5 w-3.5 text-slate-400" />
                  {t.email}
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. planner.bejaia@culture.gov.dz"
                  className="w-full bg-slate-800/50 border border-slate-700 rounded-xl p-3 text-sm text-white focus:outline-none focus:border-[#2563EB] focus:ring-1 focus:ring-[#2563EB]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                  <Lock className="h-3.5 w-3.5 text-slate-400" />
                  {t.password}
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-slate-800/50 border border-slate-700 rounded-xl p-3 text-sm text-white focus:outline-none focus:border-[#2563EB] pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className={`absolute ${isRTL ? "left-3" : "right-3"} top-3.5 text-slate-400 hover:text-white`}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div className="flex justify-between items-center text-xs text-slate-400 py-1">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="accent-[#2563EB] rounded cursor-pointer"
                  />
                  <span>{t.rememberMe}</span>
                </label>
                <a href="#reset-pass" className="hover:text-white hover:underline">
                  {t.forgotPassword}
                </a>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full bg-gradient-to-r from-[#2563EB] to-[#1E40AF] p-3 rounded-xl font-bold text-xs uppercase tracking-widest text-white shadow-lg shadow-[#2563EB]/20 hover:brightness-110 active:scale-[0.98] transition"
                >
                  {t.submitLogin}
                </button>
              </div>
            </form>

            <div className="text-center pt-2 border-t border-slate-800/65">
              <button
                onClick={() => setStep("register")}
                className="text-xs text-blue-400 hover:text-white font-semibold flex items-center justify-center gap-1.5 mx-auto hover:underline"
              >
                <User className="h-3.5 w-3.5" />
                {t.orCreateAccount}
              </button>
            </div>
          </div>
        )}

        {/* Step 4 – Detailed Registration Screen */}
        {step === "register" && (
          <div className="space-y-5" id="registration-module">
            <div className="text-center space-y-1">
              <h2 className="text-xl font-extrabold text-white">
                {t.authRegister}
              </h2>
              <p className="text-xs text-slate-400">
                Setup your credential ledger security signatures
              </p>
            </div>

            <form onSubmit={handleRegisterSubmit} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-slate-300">{t.firstName}</label>
                  <input
                    type="text"
                    required
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="Mehdi"
                    className="w-full bg-slate-800/50 border border-slate-700 rounded-lg p-2 text-xs text-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-slate-300">{t.lastName}</label>
                  <input
                    type="text"
                    required
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder="Amrani"
                    className="w-full bg-slate-800/50 border border-slate-700 rounded-lg p-2 text-xs text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-slate-300">{t.institutionLabel}</label>
                  <input
                    type="text"
                    required
                    value={institution}
                    onChange={(e) => setInstitution(e.target.value)}
                    placeholder="e.g. OGEBC Béjaïa"
                    className="w-full bg-slate-800/50 border border-slate-700 rounded-lg p-2 text-xs text-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-slate-300">{t.jobTitle}</label>
                  <input
                    type="text"
                    required
                    value={jobTitle}
                    onChange={(e) => setJobTitle(e.target.value)}
                    placeholder="e.g. Architectural Historian"
                    className="w-full bg-slate-800/50 border border-slate-700 rounded-lg p-2 text-xs text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-slate-300">{t.email}</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="expert.bejaia@ogebc.dz"
                    className="w-full bg-slate-800/50 border border-slate-700 rounded-lg p-2 text-xs text-white"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-slate-300">{t.phone}</label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+213 (0) 550..."
                    className="w-full bg-slate-800/50 border border-slate-700 rounded-lg p-2 text-xs text-white"
                  />
                </div>
              </div>

              {/* Role Selection Picker - Crucial Gov Requirement */}
              <div className="space-y-1.5 border-t border-slate-800 pt-2.5">
                <label className="text-xs font-semibold text-slate-300 block mb-1">
                  {t.rolePicker}
                </label>
                <select
                  value={selectedRole}
                  onChange={(e) => setSelectedRole(e.target.value as UserRole)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-[#2563EB]"
                >
                  <option value={UserRole.PLANNER}>{t.rolePlanner}</option>
                  <option value={UserRole.ADMIN}>Administrator (ANSS Principal)</option>
                  <option value={UserRole.MUNICIPALITY}>{t.roleMunicipality}</option>
                  <option value={UserRole.AUTHORITY}>{t.roleMinistry}</option>
                  <option value={UserRole.CONSULTANT}>{t.roleConsultant}</option>
                  <option value={UserRole.OWNER}>{t.roleOwner}</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-slate-200">{t.password}</label>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  className="w-full bg-slate-800/50 border border-slate-700 rounded-lg p-2 text-xs text-white"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full bg-[#1F5E4E] text-[#E6D8B6] hover:bg-[#164338] p-2.5 rounded-xl font-bold text-xs uppercase tracking-wider transition active:scale-95 shadow-md shadow-[#1F5E4E]/15"
                >
                  {t.submitRegister}
                </button>
              </div>
            </form>

            <div className="text-center pt-2 border-t border-slate-800/70">
              <button
                onClick={() => setStep("login")}
                className="text-xs text-[#E6D8B6] hover:text-white font-semibold hover:underline"
              >
                {t.orLogin}
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
