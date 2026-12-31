import { redirect } from "next/navigation";
import { AdminSiteViewer } from "@/components/admin/AdminSiteViewer";
import { getAdminSession } from "@/lib/server/auth";
import { getPublicSiteBundle, getSiteDocument, listMemories } from "@/lib/server/store";

export const dynamic = "force-dynamic";

export default async function AdminSitePage() {
  const session = await getAdminSession();
  if (!session) {
    redirect("/admin/login");
  }

  const [doc, publicBundle, allMemories] = await Promise.all([
    getSiteDocument(),
    getPublicSiteBundle(true),
    listMemories(),
  ]);

  return (
    <AdminSiteViewer
      adminEmail={session.email}
      content={doc.draft}
      albums={publicBundle.albums}
      memories={publicBundle.memories}
      allMemoriesCount={allMemories.length}
      milestones={publicBundle.milestones}
      tracks={publicBundle.tracks}
    />
  );
}
