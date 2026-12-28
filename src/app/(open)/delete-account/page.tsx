import { ButtonLink } from "@/components/ui/button";
import { PageHeader } from "@/components/ui";
import { getCurrentUser } from "@/server/auth/session";
import { env } from "@/server/env";
import { openPage } from "@/server/site";

export const generateMetadata = () => openPage({ title: "ანგარიშის წაშლა", description: "როგორ წაშალო LinguaPro-ს ანგარიში და მონაცემები.", path: "/delete-account" });

/** Google Play links here from the app's page, so it has to make sense without the app and without signing in. */
export default async function DeleteAccountPage() {
  const user = await getCurrentUser();
  const email = env().CONTACT_EMAIL;
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader title="LinguaPro: ანგარიშის წაშლა" />
      <ol className="list-decimal space-y-2 pl-6">
        <li>შედი შენი ანგარიშით საიტზე. აპი ამისთვის საჭირო არ არის.</li>
        <li>გახსენი „პროფილი და პარამეტრები“ და ჩადი ბოლოში, „ანგარიშის წაშლამდე“.</li>
        <li>დააჭირე „ანგარიშის წაშლას“ და დაადასტურე პაროლით.</li>
      </ol>
      <p>მაშინვე და სამუდამოდ იშლება ანგარიში, ელფოსტა, ტელეფონის ნომერი, პროგრესი, ლექსიკონი, ნაწერები და AI საუბრები.</p>
      {email && <p>თუ პაროლი აღარ გახსოვს, მოგვწერე იმავე ელფოსტიდან, რომლითაც დარეგისტრირდი: <a href={`mailto:${email}`} className="font-semibold text-primary underline underline-offset-4">{email}</a></p>}
      <ButtonLink href={user ? "/settings#delete" : "/login"}>{user ? "ანგარიშის წაშლაზე გადასვლა" : "შესვლა"}</ButtonLink>
      <section lang="en" className="space-y-2 border-t border-line pt-6 text-muted">
        <h2 className="text-lg font-bold text-ink">Delete your LinguaPro account</h2>
        <p>Sign in on this website, open “პროფილი და პარამეტრები” (profile and settings), choose “ანგარიშის წაშლა” (delete account) at the bottom and confirm with your password. The account, email address, phone number, progress, vocabulary, writing and AI conversations are deleted at once and for good.{email && ` If you forgot your password, write to ${email} from the address you signed up with.`}</p>
      </section>
    </div>
  );
}
