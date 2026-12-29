"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Button } from "@/components/ui";
import { Input, TextArea } from "@/components/ui";
import { Checkbox } from "@/components/ui/checkbox";
import SocialLinksForm from "@/components/ui/social-links-form";
import SearchableCountrySelect from "@/components/ui/searchable-country-select";
import { socialLinksSchema } from "@/schemas/profile-schemas";
import { BasicInfo } from "../onboarding";

interface OnboardingStep1Props {
    data?: BasicInfo;
    onComplete: (data: BasicInfo) => void;
    isLoading?: boolean;
    verifiedEmail?: string;
}

// Strong validation schema (aligned with profile schema rules) with aggressive trimming and anti-gibberish checks
const trimmedString = (field: string) =>
    z
        .string()
        .trim()
        .min(1, `${field} is required`);

const isNotGibberish = (
    value: string,
    { minWords, minAlpha, maxDigitRatio }: { minWords: number; minAlpha: number; maxDigitRatio: number }
) => {
    const trimmed = value.trim();
    const length = trimmed.length || 1;
    const alphaCount = (trimmed.match(/[A-Za-z]/g) || []).length;
    const digitCount = (trimmed.match(/\d/g) || []).length;
    const wordCount = trimmed.split(/\s+/).filter(Boolean).length;
    const repeatedCharRun = /(.)\1{4,}/.test(trimmed); // 5+ of the same char in a row
    const vowelPresent = /[aeiouAEIOU]/.test(trimmed);

    if (repeatedCharRun) return false;
    if (!vowelPresent) return false;
    if (wordCount < minWords) return false;
    if (alphaCount < minAlpha) return false;
    if (digitCount / length > maxDigitRatio) return false;
    return true;
};

const basicInfoSchema = z.object({
    fullName: trimmedString("Full name")
        .min(2, "Full name must be at least 2 characters")
        .max(20, "Full name must be less than 20 characters")
        .regex(/^[A-Za-z]+(\s[A-Za-z]+)*$/, "Use only letters and single spaces")
        .refine(
            (val) => !/\s{2,}/.test(val),
            "Full name cannot contain multiple consecutive spaces"
        )
        .refine(
            (val) => isNotGibberish(val, { minWords: 2, minAlpha: 4, maxDigitRatio: 0 }),
            "Provide a real full name (first and last), not random characters"
        ),
    email: z.string().trim().email("Invalid email format"),
    username: z
        .string()
        .trim()
        .min(3, "Username must be at least 3 characters")
        .max(32, "Username must be less than 32 characters")
        .regex(/^[a-zA-Z0-9_.-]+$/, "Only letters, numbers, underscores, periods, and hyphens are allowed"),
    phone: z
        .string()
        .trim()
        .max(20, "Phone must be less than 20 characters")
        .regex(/^[0-9+()\-\s]*$/, "Phone can only contain numbers and + ( ) -")
        .optional()
        .or(z.literal("")),
    location: trimmedString("Location")
        .min(2, "Location is required"),
    bio: trimmedString("Bio")
        .min(50, "Bio must be at least 50 characters")
        .max(500, "Bio must be less than 500 characters")
        .regex(/[A-Za-z]/, "Bio must include letters, not just numbers or symbols")
        .refine(
            (val) => isNotGibberish(val, { minWords: 5, minAlpha: 20, maxDigitRatio: 0.3 }),
            "Tell your story with real words (not random text or mostly numbers)"
        ),
    socialLinks: socialLinksSchema.optional().default({})
});

export default function OnboardingStep1({ data, onComplete, isLoading = false, verifiedEmail }: OnboardingStep1Props) {
    const [acceptedTerms, setAcceptedTerms] = useState(false);
    const { register, handleSubmit, formState: { errors }, watch, setValue } = useForm<BasicInfo>({
        resolver: zodResolver(basicInfoSchema),
        defaultValues: {
            ...data,
            email: verifiedEmail || data?.email || "",
            socialLinks: data?.socialLinks || {},
            phone: data?.phone || ""
        }
    });

    const onSubmit = (formData: BasicInfo) => {
        onComplete(formData);
    };

    // Handle input filtering for fullName and location
    const handleInput = (e: React.ChangeEvent<HTMLInputElement>) => {
        let filteredValue = e.target.value;

        // Allow letters and single spaces, but:
        // - Remove numbers and special characters
        // - Remove spaces at the start
        // - Replace multiple consecutive spaces with single space
        filteredValue = filteredValue.replace(/[^A-Za-z\s]/g, ""); // Remove non-letters/non-spaces
        filteredValue = filteredValue.replace(/^\s+/, ""); // Remove leading spaces
        filteredValue = filteredValue.replace(/\s{2,}/g, " "); // Replace multiple spaces with single space

        if (e.target.value !== filteredValue) {
            e.target.value = filteredValue;
            // Trigger change events for react-hook-form
            const inputEvent = new Event("input", { bubbles: true });
            const changeEvent = new Event("change", { bubbles: true });
            e.target.dispatchEvent(inputEvent);
            e.target.dispatchEvent(changeEvent);
        }
    };

    // Handle keydown to prevent space at start and multiple consecutive spaces
    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === " ") {
            const currentValue = e.currentTarget.value;
            const cursorPosition = e.currentTarget.selectionStart || 0;
            const textBeforeCursor = currentValue.substring(0, cursorPosition);

            // Prevent space if:
            // - Field is empty (no text before cursor)
            // - Last character before cursor is already a space
            if (textBeforeCursor.trim().length === 0 || textBeforeCursor.endsWith(" ")) {
                e.preventDefault();
            }
        }
    };

    // Handle blur to trim whitespace
    const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
        const trimmedValue = e.target.value.trim();
        if (e.target.value !== trimmedValue) {
            e.target.value = trimmedValue;
            // Trigger change events for react-hook-form
            const inputEvent = new Event("input", { bubbles: true });
            const changeEvent = new Event("change", { bubbles: true });
            e.target.dispatchEvent(inputEvent);
            e.target.dispatchEvent(changeEvent);
        }
    };

    return (
        <div className="bg-paper ">
            {/* <div className="mb-6">
                <h2 className="text-2xl font-semibold text-tangerine mb-2">Basic Information</h2>
            </div> */}

            <form
                onSubmit={handleSubmit(
                    onSubmit,
                    (formErrors) => {
                        const firstError = Object.values(formErrors)[0];
                        const message =
                            firstError?.message ||
                            (Array.isArray(firstError) && firstError[0]?.message) ||
                            "Please fix the highlighted errors before submitting";
                        toast.error(message);
                    }
                )}
                className="space-y-6"
            >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Full Name *
                        </label>
                        <Input
                            {...register("fullName", { required: "Full name is required" })}
                            placeholder="Enter your full name"
                            hasError={!!errors.fullName}
                            rounded="md"
                            onInput={handleInput}
                            onKeyDown={handleKeyDown}
                            onBlur={handleBlur}
                        />
                        {errors.fullName && (
                            <p className="mt-1 text-sm text-red-600">{errors.fullName.message}</p>
                        )}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Email *
                        </label>
                        <Input
                            {...register("email", {
                                required: "Email is required",
                                pattern: {
                                    value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                                    message: "Invalid email format"
                                }
                            })}
                            type="email"
                            placeholder="Enter your email"
                            hasError={!!errors.email}
                            disabled={!!verifiedEmail}
                            rounded="md"
                        />
                        {errors.email && (
                            <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>
                        )}
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Username
                        </label>
                        <Input
                            {...register("username")}
                            placeholder="Enter your username"
                            hasError={!!errors.username}
                            rounded="md"
                        />
                        {errors.username && (
                            <p className="mt-1 text-sm text-red-600">{errors.username.message}</p>
                        )}
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Location *
                        </label>
                        <SearchableCountrySelect
                            value={watch("location") || ""}
                            onValueChange={(value) => setValue("location", value, { shouldValidate: true })}
                            placeholder="Select your country"
                            className={`py-7 !w-full ${errors.location ? "border-red-500" : ""}`}
                        />
                        {errors.location && (
                            <p className="mt-1 text-sm text-red-600">{errors.location.message}</p>
                        )}
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Vision *
                    </label>
                    <TextArea
                        {...register("bio", {
                            required: "Vision is required",
                            minLength: { value: 50, message: "Vision must be at least 50 characters" }
                        })}
                        placeholder="Tell us about your artistic journey, style, and what makes your work unique..."
                        rows={4}
                        hasError={!!errors.bio}
                    />
                    {errors.bio && (
                        <p className="mt-1 text-sm text-red-600">{errors.bio.message}</p>
                    )}
                    <p className="mt-1 text-sm text-gray-500">Minimum 50 characters</p>
                </div>


                {/* Social Links */}
                <div>
                    <h3 className="text-lg font-medium text-tangerine mb-4">Social Media</h3>
                    <SocialLinksForm
                        register={register}
                        setValue={setValue}
                        watch={watch}
                        errors={errors}
                        socialLinks={data?.socialLinks || {}}
                    />
                </div>

                {/* Terms and Conditions */}
                <div className="pt-4 border-t border-gray-200">
                    <div className="bg-tangerine/10 rounded-lg p-4 mb-4 max-h-80 overflow-y-auto relative z-10" tabIndex={0}>
                        <h4 className="text-sm font-semibold text-night-sky mb-3"> Artist Terms of Service</h4>
                        <div className="text-xs text-gray-700 space-y-2 text-justify">
                            <p>
                                By submitting this application, you agree to the following terms and conditions:
                            </p>
                            <p>
                                These Artist Terms of Service <b>(the “Artist Terms”)</b> constitute a binding agreement between you <b>(“you” or “your”)</b> and Rise Creative Studios LLC, doing business as Lucid Art Intelligence <b>(“Lucid,” “we,” “us,” or “our”)</b>, governing your registration for and use of creator, artist, and seller features on the Lucid platform, including any websites, applications, tools, storefronts, interfaces, and related services we provide for listing, marketing, licensing, and selling Artwork (as defined below) (collectively, the <b>“Platform”</b>). By creating an Artist account or otherwise accessing or using the Platform as an artist, you agree to these Artist Terms and all policies incorporated by reference, including our General Terms of Service at _______ and our Privacy Policy at _____(collectively, the <b>“Policies”</b>). If you do not agree to these Artist Terms, do not register or use the Platform as an artist or seller.
                                These Artist Terms apply only to artists on the Platform. General and buyer-specific terms are addressed separately in Lucid’s General Terms of Service.

                            </p>
                            <br />
                            <i>
                                Important: These Artist Terms include limitations of liability, disclaimers of warranties, an indemnification obligation, rights to remove content and suspend accounts, and procedures for copyright takedowns. Please read them carefully.

                            </i>
                            <ol className="list-decimal list-inside space-y-1 ml-2">
                                <li>
                                    <b>Eligibility; Account Registration</b>
                                    <br />
                                    &nbsp;You must be at least the age of majority in your jurisdiction and have the legal capacity to enter into these Artist Terms. If you register on behalf of a business, you represent and warrant that you have authority to bind that business and that all references to “you” refer to that business. You must provide accurate, complete account information and keep it up to date. You are responsible for safeguarding your credentials and any activity under your account. You may not register or use the Platform if you are subject to applicable sanctions, are located in a restricted jurisdiction, or are prohibited by law from accessing the Platform.

                                </li>
                                <li> <b>Changes to Artist Terms; Platform Modifications</b>
                                    <br />
                                    &nbsp;
                                    Lucid may modify these Artist Terms or the Policies at any time. Changes take effect upon posting with an updated “Last Updated” date. Your continued use after changes constitutes acceptance. If you do not agree, you must stop using the Platform and close your account. Lucid may modify, suspend, or discontinue any Platform feature or functionality in whole or in part at any time.
                                </li>
                                <li> <b>Platform Overview; Relationship of the Parties</b>
                                    <br />
                                    &nbsp;Lucid provides a technology Platform enabling artists to create and manage storefronts, upload and list artwork and other multi-media content created through the use of AI tools and offer specified tiers of artwork or licenses to buyers. As a default, pricing and license tiers for all Offerings (as defined below) are set by Lucid within the Platform, although artists may have the ability to have certain bespoke pricing and license terms be available upon request. The Platform is exclusively for artwork and other multi-media content created through the use of AI tools; any other works of art or content are not permitted. Buyers interact with artist storefronts and may purchase the Offerings available. Lucid is not a party to transactions between artists and buyers except as expressly stated in these Artist Terms. Lucid does not provide legal, business, accounting, or tax advice and does not guarantee sales, pricing, or outcomes. Lucid is not your agent, broker, employer, or fiduciary. Except as expressly stated, you are solely responsible for your listings, content (excluding pricing and license tiers, which are determined by Lucid), compliance with law, and customer service related to your Offerings.

                                </li>
                                <li> <b>Artist Content; AI‑Only Requirement</b>
                                    <br />
                                    For purposes of these Artist Terms:
                                    <ul className="list-disc list-inside space-y-1 ml-2">
                                        <li>
                                            <b>“Artist Content”</b> means any artwork, image, audiovisual work, sound recording, multi-media work, prompt, training data, metadata, textual description, title, tag, model file, style, configuration, documentation, template, collection, series, or other content or material that you provide, upload, publish, list, display, or otherwise make available on or through the Platform.
                                        </li>
                                        <li>
                                            <b>“AI Tools”</b> means any generative artificial intelligence tool, service, or model used by you to create, generate, enhance, or modify Artist Content, including third-party tools such as Midjourney, DALL·E, Stable Diffusion, Adobe Firefly, self-hosted models, or custom fine-tuned models.
                                        </li>
                                        <li>
                                            <b>“Offerings”</b> means license rights, digital downloads, commissions, or other products or services that you make available to buyers via the Platform.
                                        </li>
                                        <br />
                                        <u>AI Tool Utilization Requirement:</u>  All Artist Content listed or sold on the Platform must be created utilizing AI Tools. Purely human-created works without the use of AI Tools are prohibited. Non-AI elements such as titles, descriptions, tags, and metadata may accompany Artist Content, but the core creative output offered for sale must be generated through the use of AI Tools.
                                    </ul>

                                </li>
                                <li> <b>Intellectual Property; License.</b>
                                    <br />
                                    As between you and Lucid, and subject to the licenses granted below, you retain all right, title, and interest (including intellectual property rights) in and to your Artist Content. Nothing in these Artist Terms transfers ownership of your Artist Content to Lucid, except as otherwise expressly agreed in a separate written agreement signed by you and Lucid. You acknowledge that certain AI-generated outputs may have uncertain or varying copyright eligibility depending on applicable law and the extent of human authorship. Nothing in these Artist Terms constitutes a representation or warranty by Lucid regarding the copyrightability, protectability, or registrability of any Artist Content, and you remain solely responsible for assessing and managing your own intellectual property rights.

                                    <br />
                                    <br />
                                    Lucid and its licensors own and reserve all rights in the Platform and Lucid materials, including Lucid’s trademarks, logos, branding, designs, software, interfaces, and documentation. You receive no rights in the Platform except as expressly granted herein.
                                    <br />
                                    <br />
                                    To operate and promote the Platform, you grant to Lucid a worldwide, non-exclusive, royalty-free, fully paid-up license, with the right to sublicense solely as described here, to host, store, cache, reproduce, process, adapt, modify (solely for formatting, transcoding, or technical integration purposes), publish, publicly display, publicly perform, distribute, index, market, and otherwise use your Artist Content in any media now known or later developed for the following limited purposes: (a) operating, providing, improving, localizing, testing, securing, and maintaining the Platform (including storefronts, search, discovery, recommendations, and preview functionality); (b) marketing and promoting your listings and the Platform (e.g., displaying thumbnails, previews, and excerpts; use in site features, collections, newsletters, social media, ads, emails, and editorial content); (c) enabling purchases, fulfillment, and delivery (e.g., downloads, streaming, printing via third-party print providers) of your Offerings to buyers; and (d) enabling Platform integrations with third-party service providers (e.g., hosting/CDN, content moderation vendors, fraud prevention tools, analytics, and print or fulfillment providers).

                                    <br />
                                    <br />
                                    You authorize Lucid to grant sublicenses to third-party service providers and fulfillment partners solely as necessary for these purposes. Lucid will not sell or license your Artist Content to third parties outside of the Platform’s operation and promotion without your separate consent, except as necessary to enable buyer licenses or purchases you have configured. The foregoing license is co-extensive with your use of the Platform and your availability of the Artist Content on the Platform; for archival, compliance, and operational integrity, Lucid may retain and use backup copies for a reasonable period post-removal and may retain content as required by law or to resolve disputes, enforce these Artist Terms or the Policies, and maintain audit logs. To the extent permitted by law, you waive and agree not to assert moral or similar rights against Lucid and its sublicensees solely to the limited extent necessary for the above license. Lucid will use commercially reasonable efforts to attribute the artist or storefront name when displaying Artist Content within the Platform where feasible. You grant Lucid a perpetual, irrevocable, worldwide, royalty-free license to use, reproduce, modify, and otherwise exploit any feedback you provide regarding the Platform without restriction.

                                    <br />
                                    <br />
                                    You acknowledge and agree that by listing Artist Content on the Platform, you are providing an Offering pursuant to which buyers may select from any of the Lucid-provided license terms and usage tiers via the Platform interface, subject to Lucid’s established pricing and license tier structure, or otherwise pursuant to the bespoke pricing and license you make available to buyers upon request. You represent and warrant that you have all necessary rights to grant such licenses, and you authorize Lucid to present, administer, and facilitate the delivery of those licenses to buyers on your behalf.

                                    <br />
                                    <br />
                                    Lucid may organize, display, or promote Artwork and other content through search results, advertising, or recommendations. The order and prominence of content may be influenced by factors such as relevance, popularity, user preferences, or paid promotions. Lucid may use your content in connection with such features, including for promotional purposes, without compensation to you.
                                    <br />
                                    <br />
                                </li>

                                <li> <b>AI Content; Third-Party AI Tools</b>
                                    <br />
                                    All Artist Content on the Platform must be created utilizing AI Tools. You are solely responsible for ensuring that your use of any third-party AI tools, services, or models in connection with your Artist Content complies with all applicable terms, conditions, and policies of those third parties, including any restrictions on use, attribution, or licensing. Lucid does not control, endorse, or assume any responsibility for your use of third-party AI tools or services, and disclaims all liability arising from or relating to your use of such tools or services.

                                </li>
                                <p>  Without limiting your obligations hereunder: </p>

                                <ol type="a">
                                    <li>
                                        (a) you represent and warrant that you have all necessary rights, permissions, and authorizations to use any AI Tools that contributed to the creation of your Artist Content, including compliance with the AI Tools’ terms, content policies, and attribution requirements, if any; .
                                    </li>
                                    <br />


                                    <li>
                                        (b) you shall not upload or list Artist Content that infringes, misappropriates, or violates any third-party rights, including copyrights, trademarks, rights of publicity, privacy rights, trade secrets, or contractual restrictions (including any AI Tools’ training data restrictions or output controls);
                                    </li>
                                    <br />

                                    <li>
                                        (c) if your Artist Content uses or depicts third-party elements (e.g., identifiable persons, trademarks, branded designs, protected characters or styles), you are responsible for obtaining and maintaining all necessary rights, permissions, releases, or clearances, and for accurately disclosing restrictions or required attributions in your listing; and
                                    </li>
                                    <br />

                                    <li>
                                        (d) you acknowledge that AI-generated outputs can inadvertently reflect protected content from training data or generate content similar to third-party works, and you agree to conduct reasonable diligence, employ prompt engineering practices to reduce infringement risks, and comply with any Platform safeguards or content filters. Lucid may, but is not obligated to, implement content moderation tools, filtering, or pre-publication review to mitigate risks associated with AI-generated content. You remain responsible for your Artist Content in all cases.
                                    </li>
                                    <br />
                                </ol>

                                <li> <b>Acceptable Use; Moderation; Enforcement; Appeals</b>
                                    <br />
                                    You may not use the Platform to upload, list, sell, promote, or otherwise make available any content or engage in any activity that:
                                    <ol type="A">
                                        <li>
                                            (a) offers or includes artworks or multi-media content that are not created utilizing AI Tools;
                                        </li>
                                        <li>
                                            (b) is illegal, promotes illegal activity, or could give rise to civil or criminal liability;

                                        </li>
                                        <li>
                                            (c) infringes or violates any third-party intellectual property or proprietary rights;
                                        </li>
                                        <li>
                                            (d) depicts or promotes sexually explicit content, sexual exploitation, minors or persons who appear to be minors, bestiality, incest, rape, sexual violence, or non-consensual acts;

                                        </li>
                                        <li>
                                            (e) depicts or glorifies gratuitous violence, extreme gore, or content intended to incite violence or harassment;

                                        </li>
                                        <li>
                                            (f) is hateful, harassing, discriminatory, or incites hatred or violence against a protected class;
                                        </li>
                                        <li>
                                            (g) contains malware, spyware, or code intended to disrupt systems, bypass security, or scrape the Platform;

                                        </li>
                                        <li>
                                            (h) constitutes spam, deceptive practices, fraud, scams, or misleading listings;

                                        </li>
                                        <li>
                                            (i) violates privacy or publicity rights, including doxxing or unauthorized use of a person’s image, voice, or likeness;
                                        </li>
                                        <li>
                                            (j) circumvents fees or access controls, or reproduces Platform interfaces or data without authorization; or
                                        </li>
                                        <li>
                                            (k) violates these Artist Terms, the Policies, or any applicable law.
                                        </li>
                                    </ol>
                                    <p>
                                        <br />
                                        Lucid may update these categories in the Policies and you must comply with all updates.
                                        <br />
                                        <br />
                                        Lucid may, but is not obligated to, review, screen, filter, or moderate Artist Content, including through automated and manual measures. Lucid does not guarantee that it will detect or prevent all prohibited or infringing content and does not and cannot verify the originality, authorship, or non-infringing status of Artist Content. Lucid may request information reasonably necessary to verify that Artist Content was generated using AI Tools (e.g., prompts, settings, model/version, or workflow summaries), and you agree to cooperate. Lucid reserves the right, in its sole discretion and without liability, to remove, restrict, or disable access to any Artist Content; to suspend or terminate your account; or to take any other remedial action if Lucid believes your conduct or content violates these Artist Terms, the Policies, applicable law, or rights of others, or if necessary to protect the Platform or its users. Lucid’s decisions are final within the Platform.

                                    </p>
                                </li>

                                <li><b>Listings and Buyer Experience</b>
                                    <br />
                                    You control your listings, formats, and availability, subject to these Artist Terms, while license tiers and pricing are typically determined by Lucid (unless you choose to offer bespoke terms and pricing to buyers upon request). You must provide accurate, non-misleading descriptions, disclose material limitations, technical requirements, and any restrictions, and honor your stated terms and commitments. You must also accurately disclose that the work was created utilizing AI Tools and, where requested by the Platform, identify the AI Tools used to create the work. You must maintain sufficient rights to fulfill sales and licenses. You are responsible for customer service related to your Offerings (e.g., questions about content, scope of license, technical file issues). Lucid may surface your listings in search, discovery, collections, and other merchandising features. Placement or visibility is not guaranteed and may vary based on quality signals, policy compliance, buyer interest, and operational factors.
                                </li>


                                <li><b>Payments to Artists; Royalties; Payment Processing</b>
                                    <br />
                                    Lucid will remit to you, as an Artist, royalties and other amounts arising from the sale or licensing of your Offerings on the Platform in accordance with the payment terms and schedule established by Lucid and as further described in the Platform interface. All such payments will be calculated based on the net amounts actually received by Lucid from buyers for your Offerings, less any applicable fees, charges, refunds, reversals, taxes, or other deductions as set forth in the Policies or as otherwise communicated to you.
                                    <br />
                                    <br />
                                    You acknowledge and agree that all payments to you will be made and distributed exclusively through Lucid’s designated third-party payment processor. As a condition to receiving any payments, you must provide all information, documentation, and consents required by the payment processor, including but not limited to tax identification information, payment account details, and any other information necessary to verify your identity and comply with applicable laws and regulations. You are solely responsible for ensuring that all such information is accurate, complete, and kept up to date.
                                    <br />
                                    <br />
                                    All payments to you will be subject to, and made in accordance with, the terms, conditions, and policies of the third-party payment processor, which may include requirements regarding minimum payout thresholds, payment methods, timing of disbursements, and compliance with anti-fraud, anti-money laundering, and sanctions screening procedures. Lucid is not responsible for any delays, holds, errors, or non-payment resulting from your failure to comply with the payment processor’s requirements or from any actions or omissions of the payment processor. Lucid reserves the right to withhold, offset, or delay payments to you as necessary to comply with law, resolve disputes, address suspected fraud or abuse, or enforce these Artist Terms or the Policies. You are solely responsible for any taxes, fees, or charges arising from payments made to you under these Artist Terms.
                                    <br />
                                    <br />



                                </li>

                                <li><b> Warranties; Disclaimers; Limitation of Liability</b>
                                    <br />
                                    You represent and warrant that:

                                    <ol type="A">
                                        <li>
                                            (a) you have and will maintain all necessary rights, licenses, consents, and permissions to upload, list, distribute, and license your Artist Content and Offerings via the Platform and to grant the licenses contemplated by these Artist Terms;
                                        </li>
                                        <li>(b) your Artist Content and Offerings, and your activities on the Platform, do not and will not infringe, misappropriate, or violate any third-party rights or applicable law or any applicable terms of any AI Tools or third-party services used in creating your Artist Content;
                                        </li>
                                        <li>(c) you have complied and will comply with applicable terms of any AI Tools or third-party services used in creating your Artist Content;
                                        </li>
                                        <li>(d) your listings are accurate, not misleading, and include all necessary disclosures; and
                                        </li>
                                        <li>(e) you will comply with these Artist Terms, the Policies, and all applicable laws and regulations, including privacy, consumer protection, and intellectual property laws.</li>

                                    </ol>
                                    <br />
                                    <p>THE PLATFORM AND ALL RELATED SERVICES ARE PROVIDED “AS IS” AND “AS AVAILABLE.” TO THE MAXIMUM EXTENT PERMITTED BY LAW, LUCID DISCLAIMS ALL WARRANTIES, EXPRESS, IMPLIED, OR STATUTORY, INCLUDING IMPLIED WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, TITLE, AND NON-INFRINGEMENT. LUCID DOES NOT WARRANT THAT THE PLATFORM WILL BE UNINTERRUPTED, TIMELY, SECURE, OR ERROR-FREE, THAT CONTENT WILL BE
                                        <br />
                                        PRESERVED OR REMAIN AVAILABLE, OR THAT MODERATION WILL DETECT OR REMOVE ALL HARMFUL OR INFRINGING CONTENT. LUCID IS NOT RESPONSIBLE FOR THIRD-PARTY SERVICES (INCLUDING HOSTING/CDNS, FULFILLMENT, OR AI TOOLS) OR FOR BUYER ACTIONS.
                                        <br />

                                        TO THE MAXIMUM EXTENT PERMITTED BY LAW, LUCID WILL NOT BE LIABLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, EXEMPLARY, OR PUNITIVE DAMAGES, OR ANY LOSS OF PROFITS, REVENUES, GOODWILL, DATA, OR OPPORTUNITIES, ARISING OUT OF OR RELATED TO THESE ARTIST TERMS OR YOUR USE OF THE PLATFORM, WHETHER BASED IN CONTRACT, TORT (INCLUDING NEGLIGENCE), STRICT LIABILITY, OR OTHERWISE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGES. WITHOUT LIMITING THE FOREGOING, LUCID WILL NOT BE LIABLE FOR: (I) INFRINGEMENT ALLEGATIONS ARISING FROM YOUR USE OF AI TOOLS OR YOUR ARTIST CONTENT; (II) DISPUTES WITH BUYERS; (III) ACTIONS OR OMISSIONS OF THIRD-PARTY SERVICE PROVIDERS; (IV) MODERATION OR REMOVAL DECISIONS; OR (V) LOSS OF CONTENT DUE TO OUTAGES OR FAILURES. IN NO EVENT WILL LUCID’S TOTAL LIABILITY TO YOU FOR ALL CLAIMS ARISING OUT OF OR RELATED TO THESE ARTIST TERMS EXCEED ONE HUNDRED U.S. DOLLARS (USD $100). SOME JURISDICTIONS DO NOT ALLOW CERTAIN LIMITATIONS; IN SUCH CASES, LIABILITY IS LIMITED TO THE MAXIMUM EXTENT PERMITTED BY LAW.

                                    </p>
                                </li>

                                <li><b>Indemnification</b>
                                    <br />
                                    You acknowledge and agree that you are required to indemnify, defend, and hold harmless Lucid and its affiliates for any claims, liabilities, damages, losses, costs, and expenses (including reasonable attorneys’ fees) arising out of or related to your Artist Content, your use of AI Tools, your violation of these Artist Terms or the Policies, or your infringement or misappropriation of any third-party rights, as further set forth in the General Terms of Service.
                                </li>

                                <li><b>DMCA</b>
                                    <br />
                                    If your content was removed or disabled as a result of a DMCA notice (as described in the General Terms of Service) and you believe the removal was a mistake or misidentification, you may file a counter-notice with our Copyright Agent that includes: (a) your physical or electronic signature; (b) identification of the content removed or to which access was disabled and the location where it appeared; (c) a statement, under penalty of perjury, that you have a good faith belief that the content was removed or disabled as a result of mistake or misidentification; (d) your name, address, phone number, and email; and (e) a statement that you consent to the jurisdiction of the Federal District Court for the judicial district in which your address is located (or, if outside the United States, the judicial district in which Lucid is found) and that you will accept service of process from the person who provided the original DMCA notice or that person’s agent.

                                    <br />
                                    <br />
                                    Upon receipt of a valid counter-notice, we may restore the removed content after 10–14 business days at our discretion, unless the copyright claimant informs us that they have filed court action seeking to restrain the alleged infringement. Lucid may notify relevant users of DMCA notices and counter-notices and may share such notices with rights holders, users, or third parties as permitted by law.

                                </li>
                                <li><b>Term; Suspension; Termination</b>
                                    <br />
                                    These Artist Terms apply from your account creation and continue until terminated. You may terminate your account at any time via your account settings. Lucid may suspend or terminate your account, remove content, or take other action at any time, with or without notice, for any reason or no reason, including suspected violations of these Artist Terms or the Policies, legal or regulatory requirements, fraud or abuse concerns, or to protect the Platform or its users. Any provisions that by their nature should survive termination will survive.

                                    <br />
                                    <br />
                                    The license you grant to Lucid for your Artist Content is co-extensive with your use of the Platform and the availability of your Artist Content on the Platform. Lucid will not sell or license your Artist Content to third parties outside of the operation and promotion of the Platform without your separate consent, except as necessary to enable buyer licenses or purchases you have configured. For archival, compliance, and operational integrity, Lucid may retain and use backup copies of your Artist Content for a reasonable period after removal and may retain content as required by law or to resolve disputes, enforce these Artist Terms or the Policies, and maintain audit logs.


                                </li>
                                <li><b>Data Privacy and Security</b>
                                    <br />
                                    Your use of the Platform is subject to Lucid’s Privacy Policy and the data privacy and security provisions of the General Terms of Service, which are incorporated herein by reference. You are responsible for complying with all applicable data protection laws in connection with your activities on the Platform, including any direct communications or data exchanges with buyers.

                                </li>
                                <li><b>Dispute Resolution; Governing Law; Venue
                                </b>
                                    <br />
                                    All disputes, claims, or controversies arising out of or relating to these Artist Terms or your use of the Platform shall be governed by and resolved in accordance with the dispute resolution, arbitration, and governing law provisions set forth in the General Terms of Service, which are incorporated herein by reference.
                                </li>
                                <li><b>Contact; Questions
                                </b>
                                    <br />
                                    For questions regarding these Artist Terms, contact: luci@lucidartintelligence.com

                                </li>


                            </ol>
                            <p className="mt-3">
                                By checking the box below, you confirm that you have read, understood, and agree to these terms and conditions.
                            </p>
                        </div>
                    </div>
                    <Checkbox
                        id="terms-checkbox"
                        label="I agree to the terms and conditions"
                        checked={acceptedTerms}
                        onChange={(e) => setAcceptedTerms(e.target.checked)}
                        labelPosition="right"
                    />
                    {!acceptedTerms && (
                        <p className="mt-2 text-sm text-red-600">You must accept the terms and conditions to continue.</p>
                    )}
                </div>

                <div className="flex justify-end pt-6">
                    <Button
                        type="submit"
                        variant="primary"
                        size="sm"
                        disabled={isLoading || !acceptedTerms}
                    >
                        {isLoading ? "Submitting..." : "Submit"}
                    </Button>
                </div>
            </form>
        </div>
    );
}
