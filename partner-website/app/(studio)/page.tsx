import { requireStudioCompany } from "@/lib/auth";
import { getLatestFacebookPublishByListingIds } from "@/lib/data/facebook-posts";
import { getCompanyName, getPartnerListings } from "@/lib/data/listings";
import { buildHomeFeed, upcomingTasks } from "@/lib/listing-validity";
import { getEstateCompany } from "@/lib/data/company";
import { facebookPicturePath, isOwnLogo } from "@/lib/own-logo";
import { GOOD_SCORE, listingQuality } from "@/lib/listing-quality";
import { getEmailSettings } from "@/lib/data/email-settings";
import { getReminderView } from "@/lib/data/reminders";
import { HomeView } from "./HomeView";

export default async function HomePage() {
  const session = await requireStudioCompany();

  const [companyName, listings, company] = await Promise.all([
    getCompanyName(session.estateCompanyId),
    getPartnerListings(session.estateCompanyId),
    getEstateCompany(session.estateCompanyId),
  ]);

  const active = listings.filter((l) => l.status !== "rented");
  const onboarding = {
    hasContact: Boolean(company?.contactWhatsapp || company?.contactPhone || company?.contactEmail),
    listingCount: active.length,
    weak: active
      .map((l) => ({ id: l.id, title: l.title, score: listingQuality(l).score }))
      .filter((l) => l.score < GOOD_SCORE)
      .sort((a, b) => a.score - b.score),
  };

  const availableIds = listings
    .filter((l) => !l.status || l.status === "available")
    .map((l) => l.id);
  const latestFacebook = await getLatestFacebookPublishByListingIds(
    session.estateCompanyId,
    availableIds,
  );

  const display =
    session.profile.display_name?.trim() || companyName || null;
  const feed = buildHomeFeed(listings, latestFacebook);

  const [reminder, emails] = await Promise.all([
    getReminderView(session),
    session.isAdmin ? null : getEmailSettings(session),
  ]);

  return (
    <HomeView
      displayName={display}
      feed={feed}
      reminder={reminder}
      upcoming={upcomingTasks(listings)}
      listingsEmpty={listings.length === 0}
      onboarding={onboarding}
      emails={emails}
      photoTask={
        company && !isOwnLogo(company.id, company.logoUrl)
          ? {
              companyId: company.id,
              facebookPicture: facebookPicturePath(company.logoUrl) ? company.logoUrl : null,
              isAdmin: session.isAdmin,
            }
          : null
      }
    />
  );
}
