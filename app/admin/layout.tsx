"use client";
import { useT } from "@/components/locale-provider";
import { PageHeader, TITLE_BAR_HEIGHT } from "@/components/page-header";
import { useCurrentYear } from "@/hooks/use-current-year";
import { useMe } from "@/hooks/use-me";
import { fontMono, tokens } from "@/lib/theme-tokens";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Suspense, useEffect } from "react";
import { useInboxCount } from "./_shared";

const OWNER_PAGES = ["/admin", "/admin/settlement", "/admin/vehicles"];

// Requests the data behind the count, so only render this for someone with access.
function InboxLabel() {
  const t = useT();
  const { count, isLoading } = useInboxCount();
  if (isLoading) return <>{t("admin.sub_inbox")} (—)</>;
  return <>{t("admin.sub_inbox") + (count > 0 ? ` (${count})` : "")}</>;
}

function SubNav({ hasAccess }: { hasAccess: boolean }) {
  const t = useT();
  const pathname = usePathname();
  const { data: me } = useMe();
  const year = useCurrentYear();

  const ALL_PAGES = [
    {
      href: "/admin",
      label: hasAccess ? <InboxLabel /> : `${t("admin.sub_inbox")} (—)`,
    },
    { href: "/admin/vehicles", label: t("admin.sub_cars") },
    { href: "/admin/members", label: t("admin.sub_members") },
    { href: "/admin/settlement", label: t("admin.sub_settlement") },
    { href: "/admin/payments", label: t("admin.sub_payments") },
    { href: "/admin/settings", label: t("admin.sub_settings") },
  ];

  const SUB_PAGES = me?.isAdmin ? ALL_PAGES : ALL_PAGES.filter((p) => OWNER_PAGES.includes(p.href));

  return (
    <>
      <PageHeader title={t("page.admin")} subtitle={t("admin.subtitle", { year })} />
      <div
        style={{
          display: "flex",
          overflowX: "auto",
          gap: 0,
          borderBottom: `1.5px dashed ${tokens.ink}`,
          background: tokens.paper,
          position: "sticky",
          top: TITLE_BAR_HEIGHT,
          zIndex: 19,
        }}
      >
        {SUB_PAGES.map((item) => {
          const active =
            item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              style={{
                padding: "10px 14px",
                fontFamily: fontMono,
                fontSize: 9,
                fontWeight: 700,
                letterSpacing: 1.5,
                textTransform: "uppercase",
                background: active ? tokens.ink : "transparent",
                color: active ? tokens.paper : tokens.ink,
                border: "none",
                cursor: "pointer",
                whiteSpace: "nowrap",
                flexShrink: 0,
                textDecoration: "none",
                display: "inline-block",
              }}
            >
              {item.label}
            </Link>
          );
        })}
      </div>
    </>
  );
}

// The /admin area is for admins and car owners only. Everyone else goes to the dashboard,
// including an admin cloaked as a plain member, whose useMe reflects the cloaked identity
// (#179). The data APIs enforce this too; the page is only rendered once access is known, so
// it does not request data the server refuses (#410).
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { data: me, failureCount } = useMe();
  const router = useRouter();
  const refused = !!me && !me.isAdmin && !me.isOwner;
  // If we can't find out who this is (server restarting), show the page and let the APIs decide.
  const unknown = me === undefined && failureCount > 0;
  const hasAccess = (!!me && !refused) || unknown;

  useEffect(() => {
    if (refused) router.replace("/");
  }, [refused, router]);

  return (
    <div style={{ background: tokens.paperDeep, minHeight: "100dvh", paddingBottom: 80 }}>
      {!refused && (
        <Suspense>
          <SubNav hasAccess={hasAccess} />
        </Suspense>
      )}
      {hasAccess && children}
    </div>
  );
}
