"use client";
import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import GlobalSearch from "../shared/GlobalSearch";
import { MapPin, ChevronDown, UserRound, Package, ShoppingCart, Sun, Moon, Globe2, Menu, X, Bell, LayoutDashboard, LogOut, ClipboardList, Wallet } from "lucide-react";
import { useShopLocation } from "@/hooks/useShopLocation";
import { useCities } from "@/hooks/useCities";
import { getDashboardPath, resolveWebAuthUser, syncWebLogout } from "@/lib/client-session";
import { SUPPORTED_LANGUAGES, useLanguage } from "@/lib/i18n";
import styles from "./Navbar.module.css";

function DeliveryPicker({ onSelect }) {
  const { cities, error, loading } = useCities();
  const [pin, setPin] = useState("");
  const [notice, setNotice] = useState("");
  async function findCity(event) {
    event.preventDefault();
    setNotice("Checking PIN code...");
    try {
      const result = await fetch(`/api/cities?pincode=${pin}`).then(r => r.json());
      if (result.city) onSelect(result.city);
      else setNotice(result.success ? "Choose your city below. This PIN code has no delivery city listed." : "Could not check the PIN code.");
    } catch { setNotice("Could not check the PIN code."); }
  }
  return <div className={styles.picker}>
    <label>Delivery city<select defaultValue="" onChange={e => onSelect(e.target.value)}>
      <option value="" disabled>{loading ? "Loading cities..." : "Select city"}</option>
      {cities.map(city => <option key={city}>{city}</option>)}
    </select></label>
    {error && <small role="status">{error}</small>}
    <form onSubmit={findCity}><label>PIN code<input inputMode="numeric" pattern="[1-9][0-9]{5}" maxLength={6} required
      value={pin} onChange={e => setPin(e.target.value.replace(/\D/g, ""))} /></label>
      <button type="submit">Check PIN</button></form>
    {notice && <small role="status">{notice}</small>}
  </div>;
}

export default function Navbar({ isDarkMode, toggleTheme }) {
  const router = useRouter();
  const pathname = usePathname();
  const [panel, setPanel] = useState("");
  const [shopLocationOpen, setShopLocationOpen] = useState(false);
  const [cartCount, setCartCount] = useState(0);
  const { language, setLanguage, t } = useLanguage();
  const navRef = useRef(null);
  const { selectedCity, setSelectedCity } = useShopLocation({ autoDetect: false });
  const inShop = pathname === "/ShopNow" || pathname.startsWith("/ShopNow/");
  const toggle = name => setPanel(current => current === name ? "" : name);
  const close = () => setPanel("");
  const toggleMobileMenu = () => setPanel(current => current === "mobile-menu" ? "" : "mobile-menu");

  useEffect(() => {
    function updateCart() {
      try {
        const lines = JSON.parse(localStorage.getItem("MTBOSS-shop-cart") || "[]");
        setCartCount(lines.reduce((sum, line) => sum + (Number(line.quantity) || 0), 0));
      } catch { setCartCount(0); }
    }
    updateCart();
    window.addEventListener("storage", updateCart);
    window.addEventListener("cartUpdated", updateCart);
    return () => {
      window.removeEventListener("storage", updateCart);
      window.removeEventListener("cartUpdated", updateCart);
    };
  }, []);
  useEffect(() => {
    if (!panel) return;
    const dismiss = e => { if (!navRef.current?.contains(e.target)) setPanel(""); };
    const escape = e => { if (e.key === "Escape") setPanel(""); };
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("keydown", escape);
    return () => { document.removeEventListener("pointerdown", dismiss); document.removeEventListener("keydown", escape); };
  }, [panel]);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Detect logged in user - UPDATED TO LISTEN FOR CHANGES
  useEffect(() => {
    let latest = 0;
    const checkUser = async () => {
      const check = ++latest;
      try {
        const res = await fetch('/api/auth/session?portal=1', { cache: 'no-store' });
        const session = res.ok ? await res.json() : null;
        if (check !== latest) return;
        const verified = session?.user;
        const cached = verified && resolveWebAuthUser();
        setUser(verified ? { ...(cached?.role === verified.role && String(cached.id) === String(verified.id) ? cached : {}), ...verified } : null);
        if (res.status === 403) {
          await syncWebLogout();
          window.location.href = '/login?error=account_suspended';
        }
      } catch {
        if (check === latest) setUser(null);
      } finally {
        if (check === latest) setLoading(false);
      }
    };

    checkUser();

    window.addEventListener('storage', checkUser);
    window.addEventListener('userLoggedIn', checkUser);

    return () => {
      latest++;
      window.removeEventListener('storage', checkUser);
      window.removeEventListener('userLoggedIn', checkUser);
    };
  }, [pathname]); // re-check on every route change too

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      setPanel("");
    });
    return () => cancelAnimationFrame(frame);
  }, [pathname]);

  const handleLogout = async () => {
    const logoutRole = user?.role;

    await syncWebLogout();

    setUser(null);
    window.dispatchEvent(new Event('userLoggedIn'));
    router.push(
      logoutRole === 'agent'
        ? '/agent/login'
        : logoutRole === 'supplier'
          ? '/supplier/login'
          : logoutRole === 'franchise'
            ? '/franchise/login'
            : '/login'
    );
  };

  const dashboard = getDashboardPath(user?.role);
  const handleDashboard = () => {
    if (dashboard) router.push(dashboard);
  };
  const orders = "/material-orders?role=user";
  const role = user?.role;
  const profile = role === "user" ? "/userdashboard?tab=profile" : role === "admin" ? "/dashboard?tab=profile" : `${dashboard}?tab=profile`;
  const loggedLink = href => user ? href : "/login?redirect=" + encodeURIComponent(href);
  const accountMenu = user ? (
    <div className={styles.adminMenuWrap}>
      <button type="button" className={styles.adminMenuTrigger} onClick={() => toggle("account-menu")} aria-label={`Open ${user.role} account menu`} aria-expanded={panel === "account-menu"} title="Account">
        <span className={styles.adminAvatar}>{String(user.name || user.full_name || user.role || "U").charAt(0).toUpperCase()}</span>
      </button>
      {panel === "account-menu" && <div className={`${styles.popup} ${styles.adminMenu}`}>
        <strong>{user.name || user.full_name || user.role}</strong><small>{user.role}</small>
        <button type="button" onClick={() => { close(); handleDashboard(); }}><LayoutDashboard size={16}/> Dashboard</button>
        <button type="button" onClick={() => { close(); void handleLogout(); }}><LogOut size={16}/> Logout</button>
      </div>}
    </div>
  ) : null;

  const publicLinks = [
    ["/", t("home")],
    ["/quick", t("services")],
    ["/Services/professionals", t("professionals")],
    ["/Services/all", t("construction")],
    ["/calculator", t("budgetCalculator")],
    ["/ShopNow", t("shopNow")],
  ];

  if (!inShop) {
    return (
      <nav ref={navRef} aria-label="Main navigation" className={`${styles.siteNav} ${isDarkMode ? styles.dark : ""}`}>
        <div className={styles.siteBar}>
          <Link href="/" className={styles.siteLogo} aria-label="MTBOSS Home">
            <Image src="/logo.png" alt="MTBOSS" width={58} height={58} priority />
          </Link>
          <div className={styles.siteLinks}>
            <Link href="/">{t("home")}</Link>
            <Link href="/quick">{t("services")}</Link>
            <Link href="/Services/professionals">{t("professionals")}</Link>
            <Link href="/Services/all">{t("construction")}</Link>
            <Link href="/calculator">{t("budgetCalculator")}</Link>
            <Link href="/ShopNow" className={styles.siteShop}><ShoppingCart size={17}/> {t("shopNow")}</Link>
          </div>
          <div className={styles.siteSearch}><GlobalSearch user={user} isDarkMode={isDarkMode} /></div>
          <button type="button" className={`${styles.siteTheme} no-global-btn`} onClick={toggleTheme} aria-label="Toggle theme">
            {isDarkMode ? <Sun size={18}/> : <Moon size={18}/>}
          </button>
          {user ? accountMenu : (
            <Link href="/login" className={styles.siteAccount}>{t("signIn")}</Link>
          )}
          <Link href="/ShopNow" onClick={close} className={styles.mobileShopLink} aria-label="Shop Now">
            <ShoppingCart size={16} aria-hidden="true" /> <span>Shop Now</span>
          </Link>
          <button
            type="button"
            className={styles.mobileMenuButton}
            onClick={toggleMobileMenu}
            aria-label={panel === "mobile-menu" ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={panel === "mobile-menu"}
            aria-controls="public-mobile-menu"
          >
            {panel === "mobile-menu" ? <X size={21} aria-hidden="true" /> : <Menu size={21} aria-hidden="true" />}
          </button>
          <div
            id="public-mobile-menu"
            className={`${styles.mobileMenu} ${panel === "mobile-menu" ? styles.mobileMenuOpen : ""}`}
            role="menu"
            aria-hidden={panel !== "mobile-menu"}
          >
            <div className={styles.mobileMenuSearch}>
              <GlobalSearch user={user} isDarkMode={isDarkMode} />
            </div>
            <button type="button" role="menuitem" className={`${styles.mobileThemeItem} ${styles.themeWhite} no-global-btn`} onClick={() => { toggleTheme(); close(); }}>
              {isDarkMode ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />} {isDarkMode ? "Light mode" : "Dark mode"}
            </button>
            {publicLinks.map(([href, label]) => <Link key={href} href={href} role="menuitem" onClick={close}>{label}</Link>)}
            {user ? <>
              <button type="button" role="menuitem" aria-expanded={panel === "profile-info"} onClick={() => setPanel(current => current === "profile-info" ? "mobile-menu" : "profile-info")}>
                {user.name || user.full_name || user.username || user.role || "Account"}
              </button>
              {panel === "profile-info" && <div className={styles.mobileProfileInfo}>
                <strong>{user.name || user.full_name || user.username || "Account"}</strong>
                <span>{user.role}</span>
              </div>}
              <Link href={dashboard} role="menuitem" onClick={close}>Dashboard</Link>
              <button type="button" role="menuitem" onClick={() => { close(); void handleLogout(); }}>Logout</button>
            </> : <Link href="/login" role="menuitem" onClick={close}>{t("signIn")}</Link>}
          </div>
        </div>
      </nav>
    );
  }

  return (
    <nav ref={navRef} aria-label="Main navigation" className={`site-navbar ${styles.nav} ${isDarkMode ? styles.dark : ""}`}>
      <div className={styles.bar}>
        <Link href="/" onClick={close} className={styles.logo}><Image src="/logo.png" alt="MTBOSS Home" width={52} height={52} priority /></Link>
        <div className={`${styles.location} ${styles.shopLocation}`}>
          <button type="button" aria-expanded={panel === "location"} onClick={() => toggle("location")}><MapPin size={18}/>
            <span>{t("deliverTo")} <b>{selectedCity || t("selectLocation")}</b></span><ChevronDown size={14}/></button>
          {panel === "location" && <DeliveryPicker onSelect={city => { setSelectedCity(city); close(); }} />}
        </div>
        <div className={`${styles.search} ${styles.shopSearch}`} onFocus={close}><GlobalSearch key={inShop ? "shop" : "site"} inShop={inShop} user={user} isDarkMode={isDarkMode}/></div>
        <div className={`${styles.account} ${styles.shopAccount}`}>
          {user ? accountMenu : <Link href="/login"><UserRound size={18}/>{t("signIn")}</Link>}
        </div>
        <div className={`${styles.language} ${styles.shopLanguage}`}>
          <button type="button" aria-label={`Language: ${language}`} aria-expanded={panel === "language"} onClick={() => toggle("language")}>
            <Globe2 size={19}/><span className={styles.iconTooltip}>Language</span>
          </button>
          {panel === "language" && <div className={styles.popup}>
            <strong className={styles.popupTitle}>{t("chooseLanguage")}</strong>
            {[["EN", "English"], ["HI", "हिन्दी"], ["TA", "தமிழ்"], ["TE", "తెలుగు"]].map(([code, label]) => (
              <button key={code} type="button" className={`${styles.languageOption} ${language === code ? styles.languageOptionActive : ''}`} aria-pressed={language === code} onClick={() => {
                setLanguage(code);
                close();
              }}>
                <span aria-hidden="true">{language === code ? "◉" : "○"}</span> {label} - {code}
              </button>
            ))}
          </div>}
        </div>
        <Link className={`${styles.orders} ${styles.shopOrders}`} href={loggedLink(orders)} aria-label="Returns and Orders"><ClipboardList size={21}/><span className={styles.ordersLabel}>Returns &amp; Orders</span></Link>
        <Link className={`${styles.orders} ${styles.shopOrders} ${styles.shopWallet}`} href={loggedLink("/wallet")} aria-label="Wallet"><Wallet size={21}/><span className={styles.ordersLabel}>Wallet</span></Link>
        <Link className={`${styles.cart} ${styles.shopCart}`} href="/ShopNow/cart" data-cart-target="shared-cart" aria-label={`Cart (${cartCount})`}><ShoppingCart size={20}/><span className={styles.cartTooltip}>Cart</span><span className={styles.cartCount}>{cartCount}</span></Link>
        <button type="button" className={styles.shopMobileMenuButton} onClick={() => setPanel(current => current === "shop-mobile-menu" ? "" : "shop-mobile-menu")} aria-label={panel === "shop-mobile-menu" ? "Close ShopNow menu" : "Open ShopNow menu"} aria-expanded={panel === "shop-mobile-menu"} aria-controls="shop-mobile-menu">
          {panel === "shop-mobile-menu" ? <X size={21} aria-hidden="true" /> : <Menu size={21} aria-hidden="true" />}
        </button>
        <div id="shop-mobile-menu" className={`${styles.shopMobileMenu} ${["shop-mobile-menu", "mobile-language"].includes(panel) ? styles.mobileMenuOpen : ""}`} aria-hidden={!(["shop-mobile-menu", "mobile-language"].includes(panel))}>
          <div className={styles.mobileMenuSearch}><GlobalSearch inShop user={user} isDarkMode={isDarkMode} /></div>
          <button type="button" className={styles.shopMobileLocation} onClick={() => setShopLocationOpen(value => !value)}>
            <MapPin size={17} aria-hidden="true" /> {selectedCity || t("selectLocation")} <ChevronDown size={14} aria-hidden="true" />
          </button>
          <div className={shopLocationOpen ? styles.shopPickerOpen : styles.shopPickerClosed}>
            <DeliveryPicker onSelect={city => { setSelectedCity(city); setShopLocationOpen(false); close(); }} />
          </div>
          <div className={styles.shopMobileLanguage}>
            <button type="button" className={styles.shopMobileLanguageTrigger} aria-expanded={panel === "mobile-language"} onClick={() => setPanel(current => current === "mobile-language" ? "shop-mobile-menu" : "mobile-language")}><Globe2 size={17} aria-hidden="true" /> Language <span>{language}</span><ChevronDown size={14} aria-hidden="true" /></button>
            {panel === "mobile-language" && <div className={styles.shopMobileLanguageOptions}>
              {[["EN", "English"], ["HI", "Hindi"], ["TA", "Tamil"], ["TE", "Telugu"]].map(([code, name]) => <button key={code} type="button" aria-pressed={language === code} onClick={() => { setLanguage(code); setPanel("shop-mobile-menu"); }}>{name} ({code})</button>)}
            </div>}
          </div>
          <Link href={loggedLink(orders)} onClick={close}><Package size={17}/> Returns &amp; Orders</Link>
          <Link href={loggedLink("/wallet")} onClick={close}><Wallet size={17}/> Wallet</Link>
          <Link href="/ShopNow/cart" onClick={close}><ShoppingCart size={17}/> Cart <b>{cartCount}</b></Link>
          {user ? <>
            <Link href={dashboard} onClick={close}>Dashboard</Link>
            <button type="button" onClick={() => { close(); void handleLogout(); }}>Logout</button>
          </> : <Link href="/login" onClick={close}><UserRound size={17}/> {t("signIn")}</Link>}
          <button type="button" className={`${styles.themeWhite} no-global-btn`} onClick={() => { toggleTheme(); close(); }}>{isDarkMode ? <Sun size={17}/> : <Moon size={17}/>} {isDarkMode ? "Light mode" : "Dark mode"}</button>
        </div>
      </div>
    </nav>
  );
}
