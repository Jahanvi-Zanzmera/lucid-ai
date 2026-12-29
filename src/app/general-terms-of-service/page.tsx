"use client";

import { useState, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui";
import { authApi } from "@/api/auth";
import { useAppMutation } from "@/hooks/query/use-mutation";
import { toast } from "sonner";
import { getUserFriendlyErrorMessage } from "@/utils/error-handler";

export default function TermsPage() {
    const params = useSearchParams();
    const router = useRouter();
    const email = params.get("email") || "";
    const [acceptedTerms, setAcceptedTerms] = useState(false);
    const mutation = useAppMutation(authApi.acceptTerms);

    useEffect(() => {
        if (!email) {
            const storedEmail = localStorage.getItem("verifiedEmail");
            if (storedEmail) {
                router.replace(`/general-terms-of-service?email=${encodeURIComponent(storedEmail)}`);
            }
        }
    }, [email, router]);



    const handleAccept = async () => {
        if (!acceptedTerms) {
            toast.error("Please accept the terms and conditions");
            return;
        }

        const emailToUse = email || localStorage.getItem("verifiedEmail") || "";
        if (!emailToUse) {
            toast.error("Email not found", { description: "Please sign up again." });
            router.push("/signup");
            return;
        }

        try {
            await mutation.mutateAsync({ email: emailToUse });
            toast.success("Terms accepted successfully");

            const userRole = localStorage.getItem("userRole");
            if (userRole === "artist") {
                router.push("/artist/onboarding");
            } else {
                router.push("/signin");
            }
        } catch (err) {
            const eMsg = getUserFriendlyErrorMessage(err);
            toast.error("Failed to accept terms", { description: eMsg });
        }
    };

    return (
        <div className="bg-paper h-screen flex flex-col py-8 px-4 overflow-hidden">
            <div className="max-w-5xl mx-auto w-full h-full flex flex-col">
                <div className="mb-6">
                    <h1 className="text-3xl font-semibold text-tangerine mb-2">General Terms of Service
                    </h1>
                </div>

                <div
                    className="bg-tangerine/10 rounded-lg p-6 mb-6 flex-1 overflow-y-auto min-h-0 relative z-10 overscroll-contain touch-pan-y"
                    tabIndex={0}
                    onWheel={(e) => e.stopPropagation()}
                    onTouchMove={(e) => e.stopPropagation()}
                >
                    <div className="text-base  text-gray-700 space-y-2 text-justify">
                        <p>
                            By accessing or using the Services, you agree to the following terms and conditions:
                        </p>
                        <p>
                            These General Terms of Service constitute a legally binding agreement between you <b>(“you” or “your”)</b> and Rise Creative Studios LLC, d/b/a Lucid Art Intelligence  <b>(“Lucid,” “we,” “us,” or “our”)</b>, governing your access to and use of the Lucid website(s), application(s), marketplace(s), and related features (collectively, the <b>“Platform”</b>) and any services made available through or in connection with the Platform (together with the Platform, the <b>“Services”</b>). By accessing or using the Services, you acknowledge that you have read, understood, and agree to be bound by these General Terms of Service and all policies incorporated by reference (collectively, the <b>“Terms”</b>) and our Privacy Policy located at_____ [●]. If you do not agree to these Terms, do not access or use the Platform or Services.

                            <br />
                            <br />
                            These Terms apply to all visitors and users of the Platform. Supplemental terms may apply to specific features or offerings, and are incorporated by reference when presented to you.
                            <br />
                            <br />

                            Lucid operates a platform through which artists can list and offer artwork and other multi-media content created through the use of AI tools (<b>“Artwork”</b>), and through which users can discover, view, license and purchase such content. Lucid does not create, endorse, or verify user-generated content, and Lucid is not a party to transactions between users unless expressly stated.
                            <br />
                            <br />

                            Nothing in these Terms creates any agency, partnership, joint venture, employment, or franchisee relationship between you and Lucid.
                            <br />
                            <br />
                        </p>

                        <i>
                            Important: These Terms contain a dispute resolution provision that includes an arbitration agreement and a class action waiver. Please see the Dispute Resolution section below.

                        </i>
                        <ol className="list-decimal list-inside space-y-1 ml-2">
                            <li>
                                <b>Eligibility and Accounts</b>
                                <br />
                                &nbsp;You must be at least 18 years old (or the age of legal majority in your jurisdiction, if higher) to use the Services. If you are under 18, you may not use the Services. The Services are not directed to children under 13, and we do not knowingly collect personal information from children under 13 in compliance with the U.S. Children’s Online Privacy Protection Act. If we become aware that a child under 13 has provided us with personal information, we will take steps to delete such information and terminate the account. If you access or use the Services on behalf of an entity, you represent and warrant that you are authorized to bind that entity to these Terms, and “you” refers to that entity.

                                <br />
                                <br />
                                To access certain features, such as listing your Artwork or licensing Artwork from artists, you will need to create an account. You must provide accurate, current, and complete information and keep it updated. You are responsible for maintaining the confidentiality and security of your account credentials and for all activities that occur under your account, including any activity by minors or others to whom you provide access. If you share your account with others, you remain responsible for all activity on the account. Notify us promptly at luci@lucidartintelligence.com of any unauthorized use or suspected breach of security.


                            </li>
                            <br />
                            <li> <b>Changes to the Terms and Services</b>
                                <br />
                                &nbsp;
                                We may modify these Terms from time to time. Changes become effective when posted with the “Last Updated” date above. Your continued use of the Services after changes are posted constitutes acceptance. If you do not agree to the updated Terms, you must stop using the Services. We may modify, suspend, or discontinue any portion of the Services at any time, with or without notice.
                            </li>
                            <br />
                            <li> <b>Nature of the Services</b>
                                <br />
                                &nbsp;Lucid operates a marketplace facilitating the discovery, license, and purchase of Artwork offered by independent artists/sellers (<b>“Artists”</b>) through Artist storefronts and libraries on the Platform. Users of the Services who have created an account and are interested in purchasing license rights to the Artwork (<b>“Buyers”</b>) do not post requests for commissions on the Platform; rather, Buyers browse Artist storefronts and purchase the available offerings as described on the Platform.

                                <br />
                                <br />
                                Lucid is a technology provider and marketplace operator, not the creator or seller of the Artwork. Except as expressly stated in these Terms, Lucid is not a party to contracts between Buyers and Artists; Artists are solely responsible for their listings, descriptions, and any supplemental terms applicable to their Artwork. Lucid facilitates payment, license selection, digital delivery, and certain support and trust-and-safety functions, but Lucid does not pre-screen, verify, or guarantee the originality, provenance, authorship, or legality of any Artwork, nor does Lucid verify that Artwork is free of third-party rights. Lucid may, but has no obligation to, monitor, screen, review, or remove Artwork and may do so in its sole discretion, including through automated tools, human review, or both. You acknowledge that Artwork and any other content that may be posted by users may be inaccurate, infringing, harmful, deceptive, or otherwise in violation of these Terms, and you agree to exercise appropriate caution and independent judgment. To the fullest extent permitted by law, Lucid is not responsible for Artwork, statements or other content provided by users or third parties (including under 47 U.S.C. § 230, where applicable). All transactions are subject to the Policies and any checkout-presented license terms selected by you
                                <br />
                                <br />
                                For clarity about works created utilizing AI tools: (a) AI models learn patterns from large datasets and may output images or styles that resemble existing works without copying them verbatim; similarity alone does not establish infringement, and Lucid does not assess or certify “originality”; (b) creators are solely responsible for ensuring they have rights to the inputs, prompts, training data, and reference materials they use and for any licenses or consents (including rights of publicity, privacy, or moral rights) required for their Artwork; (c) any tags, labels, or provenance indicators offered on the Platform are informational and may be automated, errors can occur, and such indicators are not legal determinations; (d) Lucid’s decision to host, label, rank, demote, or remove content is a discretionary platform operation and does not constitute endorsement of any content or an admission of legality or illegality; and (e) nothing in these Terms imposes a duty on Lucid to monitor content or to detect or prevent infringement beyond what is required by applicable law and Lucid’s policies (including the DMCA procedures below).


                                <br />
                                <br />
                                To the fullest extent permitted by law, you release Lucid and its affiliates from any and all claims, demands, and damages arising out of or in any way connected with disputes between users, including for defective items, misrepresentations, or items that caused injury; content accessed through the Services, including offensive or inappropriate material; and interactions with other users, whether online or in person. You agree to exercise appropriate caution and independent judgment in all interactions.


                            </li>
                            <br />
                            <li> <b>Acceptable Use and Prohibited Activities</b>
                                <br />
                                You agree to use the Services only for lawful purposes and in accordance with these Terms. You shall not, and shall not permit or encourage any third party to, do any of the following:
                                <ul className="list-disc list-inside space-y-1 ml-2">
                                    <li>
                                        Upload, post, publish, display, distribute, sell, license, or otherwise make available any content that is illegal, infringing, deceptive, fraudulent, harassing, defamatory, obscene, or pornographic (including any content involving minors, simulated minors, or exploitative depictions); that depicts or promotes self-harm or harm to others; that promotes terrorism or extremist ideology; or that violates any law or third-party rights, including intellectual property, privacy, or publicity rights.

                                    </li>
                                    <li>
                                        Upload, post, or distribute content that misappropriates or infringes others’ copyrights, trademarks, patents, trade secrets, moral rights, or other proprietary rights; that includes third-party materials, trademarks, or personalities without authorization; that uses a person’s name, image, voice, or likeness (including realistic synthetic media or “deepfakes”) without consent where required by law; or that is generated from inputs, prompts, training data, or model outputs that you do not have rights to use.
                                    </li>
                                    <li>
                                        Impersonate any person or entity; falsely claim an affiliation; misrepresent authorship, provenance, or the nature of AI generation; falsely label non-original content as original; or engage in any misleading or deceptive conduct.
                                    </li>
                                    <li>
                                        Use the Services for any illegal, harmful, or abusive activity; transmit malware, bots, scrapers, or automated tools to harvest data without our prior written consent; attempt to gain unauthorized access; interfere with or disrupt the Services; circumvent security or access controls; or test the vulnerability of the Services without authorization.
                                    </li>
                                    <li>
                                        Exploit or endanger minors in any way; request or generate sexual content involving minors (real or simulated); or depict minors in sexualized contexts.
                                    </li>
                                    <li>
                                        Engage in doxxing, invasion of privacy, unlawful surveillance, or the collection or processing of personal data in violation of applicable law, including profiling or synthetic depictions that violate rights of publicity or privacy.
                                    </li>
                                    <li>
                                        Use the Services in connection with hateful or harassing content based on protected characteristics; or in a manner that endangers public safety or promotes graphic violence.
                                    </li>
                                    <li>
                                        Use the Services in violation of sanctions, export controls, or other trade restrictions; or access the Services from jurisdictions where use is prohibited by law or by Lucid’s policies.
                                    </li>
                                    <li>
                                        Reverse engineer, decompile, disassemble, or otherwise attempt to derive source code or underlying ideas except to the extent permitted by applicable law.
                                    </li>
                                    <li>
                                        Resell, rent, lease, sublicense, or otherwise exploit the Services except as expressly permitted by Lucid.
                                    </li>
                                    <p>We may remove, disable, or restrict any content or account that, in our sole discretion, violates these Terms or is harmful, objectionable, or poses risks to Lucid, users, or third parties.
                                    </p>

                                </ul>

                            </li>
                            <br />
                            <li> <b>Content Moderation; Enforcement; Suspension and Termination</b>
                                <br />
                                Lucid may, in its sole discretion, moderate content and enforce these Terms through automated and/or manual measures, including pre- or post-publication review, ranking adjustments, demotion, visibility restrictions, warnings, age-gating, content filters, removal, account restrictions, suspension, and termination. Lucid may remove or disable access to any content or suspend, restrict, or terminate any account, at any time and without notice or liability, if we believe that content or conduct violates these Terms, our policies, applicable law, or third-party rights, or poses risk to Lucid, our users, or the public.

                                <br />
                                <br />
                                Lucid maintains a policy for terminating, in appropriate circumstances, users who are repeat infringers under the Digital Millennium Copyright Act, 17 U.S.C. § 512 (the <b>“DMCA”</b>). We may remove or disable access to content that is the subject of a DMCA notice or other legal complaint, and we may take action against accounts that repeatedly post or attempt to post non-compliant content. We also reserve the right to remove or restrict content to comply with law or lawful requests from authorities.
                                <br />
                                <br />
                                Where legally advisable and at Lucid’s sole discretion, we may offer an internal appeal process for content or account actions. To appeal, follow the instructions in the relevant notice. Appeals do not guarantee reinstatement. We may request additional information and may affirm, modify, or reverse our original decision, in our sole discretion. Nothing in this section limits Lucid’s right to act immediately and without notice where necessary.

                                <br />
                                <br />
                                Upon suspension or termination, your license to use the Services ceases immediately. We may retain, remove, or disable access to content as permitted by law. Provisions that by their nature should survive will survive, including ownership, license grants (to the extent necessary to operate and improve the Services and comply with legal obligations), disclaimers, indemnities, limitations of liability, and dispute resolution.

                                <br />
                                <br />
                                Provisions that by their nature should survive will survive, including but not limited to: ownership, license grants (to the extent necessary to operate and improve the Services and comply with legal obligations), disclaimers, indemnities, limitations of liability, dispute resolution, governing law, and assignment.


                            </li>

                            <br />
                            <li> <b>DMCA Policy and Procedure</b>
                                <br />
                                If you believe that content on the Platform infringes your copyright, you may submit a DMCA notice of alleged infringement to Lucid’s designated Copyright Agent at:
                                <br />
                                <br />
                                Designated Agent: Attn: Legal Counsel
                                <br />
                                <br />
                                &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp; &nbsp;PO Box TBD
                                <br />
                                <br />

                                Email: admin@lucidartintelligence.com
                            </li>
                            <p>  Your DMCA notice must include: (a) your physical or electronic signature; (b) identification of the copyrighted work claimed to have been infringed or, if multiple works, a representative list; (c) identification of the material claimed to be infringing and information reasonably sufficient to permit us to locate it; (d) your contact information; (e) a statement that you have a good faith belief that use of the material is not authorized by the copyright owner, its agent, or the law; and (f) a statement that the information in the notification is accurate and, under penalty of perjury, that you are the copyright owner or authorized to act on the owner’s behalf.

                                <br />
                                <br />
                                For allegations relating to trademarks or other intellectual property, please contact us at the same Designated Agent contact information above with sufficient detail to identify the rights asserted and the content at issue. We may, in our discretion, remove or disable access to allegedly infringing material and notify the user.

                            </p>

                            <br />
                            <li> <b>Buyer-Specific Terms</b>
                                <br />
                                <br />
                                <u>Artwork; License Selection; Checkout Process</u>
                                <br />
                                <br />
                                <p>When you initiate a purchase on the Platform, you will be required to select from the license types and usage options made available for the particular Artwork. Prior to completing the purchase, the applicable license terms will be presented to you for review and acceptance. By completing the purchase, you agree that:</p>
                                <br />
                                <ul className="list-disc list-inside space-y-1 ml-2">
                                    <li>
                                        the license for the applicable Artwork you is the specific license option you selected at checkout, and your rights to use the Artwork are limited to those expressly granted in that license;
                                    </li>
                                    <li>
                                        the terms and conditions of the specific license you selected represent your entire right and license in and to the Artwork. Accessing or using the Artwork beyond the scope of your selected license is prohibited without purchasing an upgraded license; and

                                    </li>
                                    <li>
                                        any additional restrictions, attribution requirements, or disclosures presented by the Artist at the point of sale form part of your license.
                                    </li>

                                    <p>Lucid may update platform-standard license templates over time and may add new license options. The license applicable to your purchase is the version presented and agreed at the time of your transaction.

                                        <br />
                                        <br />
                                        <u>Ownership; No Implied Copyright Transfer</u>
                                        <br />
                                        <br />

                                        Unless otherwise expressly stated in a separate written agreement signed by the copyright owner and you, your purchase of an Artwork, whether digital or physical, does not transfer ownership of any copyright or intellectual property rights in or to the Artwork. You acquire only the limited license rights expressly specified in the license option selected at checkout and, if applicable, ownership of the tangible medium you receive (for physical items). No rights are granted by implication, estoppel, or otherwise.
                                        <br />
                                        <br />
                                        If you purchase a physical print or other tangible item, you own that physical item, but not the underlying intellectual property. You may not reproduce, distribute, publicly display, create derivative works from, or otherwise exploit the intellectual property embodied in the physical item beyond the scope of the license separately granted (if any).
                                        <br />
                                        <br />
                                        If you purchase a digital file or other downloadable asset, you receive a license to use that asset strictly in accordance with the license option selected at checkout. You do not own the digital file as intellectual property.

                                        <br />
                                        <br />
                                        <u>License Categories and Permitted Uses</u>
                                        <br />
                                        <br />
                                        The Platform may offer one or more standardized license categories for each Artwork. Each category will define the permitted scope of use (for example, personal use, commercial use, resale/merchandising, or enterprise/custom), along with any usage parameters such as audience size, distribution channels, or other limits disclosed at checkout. Your rights are limited to the category you select and pay for at the time of purchase. If you wish to expand your use (for example, to add paid advertising, resale, or broader distribution), you must purchase an appropriate category or upgraded rights before exceeding your then-current scope, if available.

                                        <br />
                                        <br />
                                        If specific limits apply (for example, unit counts, audience size, or territory/channel constraints), they will be displayed at checkout and form part of your license. You are responsible for tracking and complying with all applicable limits. Lucid may update license category definitions and templates from time to time; the license applicable to your purchase is the version presented and agreed at the time of your transaction.

                                        <br />
                                        <br />

                                        <u>Pricing; Taxes; Payment Processing</u>
                                        <br />
                                        <br />
                                        All prices, fees, and charges are as displayed on the Platform at the time of purchase and may be changed at any time prior to checkout. Payment processing is facilitated by Lucid’s third-party payment processor(s). Your payment is subject to the processor’s terms and policies; Lucid is not responsible for the processor’s acts or omissions. You are responsible for all applicable taxes, duties, and similar assessments unless Lucid is required by law to collect and remit them. Lucid may present estimated taxes at checkout and collect them where legally required.In the event of chargebacks, payment reversals, suspected fraud, or policy violations, Lucid may suspend delivery, revoke license access, disable downloads, or take other remedial actions
                                        <br />
                                        <br />
                                        <u>Delivery; Access; File Integrity</u>
                                        <br />
                                        <br />
                                        For digital Artwork, delivery is typically by enabling download or access via your account after payment confirmation. For physical items, delivery terms (including shipping, handling, and risk of loss) will be disclosed by the Artist in the listing and are the responsibility of the Artist unless stated otherwise at checkout. Lucid is not the seller or shipper of physical items unless expressly indicated.
                                        <br />
                                        <br />
                                        If a digital file is corrupt or inaccessible, contact the Artist through the Platform and Lucid support at luci@lucidartintelligence.com within 5 days of purchase. Lucid may, in its discretion, facilitate a redelivery, provide an alternative format, or issue a refund or credit consistent with these Terms.
                                        <br />
                                        <br />
                                        <u>License Term; Suspension; Termination; Content Withdrawal</u>
                                        <br />
                                        <br />Unless otherwise stated at checkout, licenses continue for the duration specified in the applicable license and remain in effect subject to your ongoing compliance. However:
                                        <br />
                                        <br />
                                        <li>
                                            If you breach these Terms or the applicable license, your license automatically terminates, and Lucid may disable further access to the Artwork. You must immediately cease use and, upon request, certify deletion and discontinuance of use.
                                        </li>
                                        <li>If Lucid receives a legal claim or takedown request or determines in its discretion that the Artwork may infringe third-party rights or violate policy, Lucid may disable access or withdraw the Artwork. Where commercially reasonable, Lucid may offer a replacement license of comparable value or a pro rata refund or credit, at Lucid’s discretion. If continued use is expressly permitted for prior uses under a “legacy” license, such permission will be stated; otherwise, you must cease further use prospectively.</li>
                                        <li>Lucid may suspend or terminate your Buyer account, remove or disable access to Artwork, or take other appropriate measures with or without notice if Lucid believes your conduct violates these Terms, the Policies, applicable law, or third-party rights, or poses risk to Lucid, Artists, or other users.
                                        </li>
                                        <br />
                                        <br />
                                        Termination or suspension does not relieve you of obligations that by their nature should survive, including payment obligations, usage restrictions, and indemnities.
                                    </p>
                                    <br />
                                    <p>
                                        <u>Refunds and Returns</u>
                                        <br />
                                        <br />
                                        Unless otherwise required by law or expressly stated at checkout:
                                        <ul className="list-disc list-inside space-y-1 ml-2">
                                            <li>All sales are final and non-refundable once files are made available for download. Exceptions may be made in Lucid’s discretion for non-delivery, file corruption not remedied after reasonable efforts, or duplicate accidental purchases reported promptly. Lucid may offer replacement files, store credits, or refunds, in our discretion.
                                            </li>
                                            <li>Refunds, returns, or exchanges for physical items are governed by the Artist’s listing and applicable law. For non-delivery or items materially not as described, contact the Artist via the Platform within 5 days of the estimated delivery date, and escalate to Lucid support at admin@lucidartintelligence.com if unresolved. Lucid may facilitate resolution but is not the seller of record.</li>
                                            <li>Chargebacks filed without first attempting good-faith resolution may result in account limitations. Any refund will result in revocation of the associated license(s) and obligation to cease use and delete copies.</li>
                                        </ul>
                                        <br />
                                    </p>

                                    <p>
                                        <u>Buyer Conduct; No Circumvention</u>
                                        <br />
                                        <br />
                                        You agree not to engage in deceptive, fraudulent, or abusive behavior on the Platform, including attempting to circumvent Platform fees or purchase flows, scraping or harvesting content or metadata, uploading malware, interfering with Platform operations or access controls, or misusing reporting or dispute mechanisms. You may not contact Artists to transact off-Platform for the purpose of avoiding fees or Policies. Lucid may limit accounts that violate these Terms or the Policies.
                                    </p>
                                    <br />
                                    <p> <u>Representations; Acknowledgements Relating to AI Content</u>
                                        <br />
                                        <br />
                                        You acknowledge and agree that:
                                        <br />
                                        <ul className="list-disc list-inside space-y-1 ml-2">
                                            <li>Artwork created utilizing AI may vary in copyright eligibility depending on applicable law and the extent of human authorship. Lucid does not provide or guarantee legal determinations as to copyrightability or freedom to operate
                                            </li>
                                            <li>Similarity to existing works can occur in AI outputs; similarity alone does not establish infringement, and Lucid does not certify originality.</li>
                                            <li>Artists, not Lucid, are responsible for their content and disclosures. You must evaluate whether the license scope and any listed permissions or restrictions are suitable for your intended use.
                                            </li>
                                            <br />
                                            You are solely responsible for compliance with all laws and for obtaining any third-party permissions required for your use.
                                        </ul>
                                    </p>
                                    <br />
                                    <p><u>Intellectual Property; Reservation of Rights</u>
                                        <br />
                                        <br />
                                        Except for the limited license expressly granted to you under your applicable license, all rights in and to the Artwork remain with the Artist and/or other rights holders. Lucid and its licensors own all rights in the Platform and related materials. No rights are granted by implication or otherwise except as expressly set forth.</p>

                                </ul>
                                <br />
                                <li><b>Search, Advertising, and Recommendation Ranking</b>
                                    <p>Lucid may organize, display, or promote Artwork and other content through search results, advertising, or recommendations. The order and prominence of content may be influenced by factors such as relevance, popularity, user preferences, or paid promotions.
                                    </p>
                                </li>
                                <br />
                                <li><b>Transactions; Third-Party Services; Fees and Taxes</b>
                                    <p>Transactions through the Services will be facilitated by third-party payment processors and service providers. Your use of third-party services is subject to their terms and privacy policies. Lucid does not control and is not responsible for third-party services and disclaims all liability arising from your use of or reliance on them.
                                        <br />
                                        <br />
                                        Prices, availability, and descriptions of content and services are subject to change without notice. Lucid may charge fees disclosed at the time of the transaction. You are responsible for all applicable taxes, duties, levies, and similar assessments arising from your transactions and use of the Services. Lucid may collect and remit taxes where legally required. Unless otherwise stated at the point of sale or required by law, all sales are final and non-refundable.
                                        <br />
                                        <br />
                                        Lucid is not a seller or party to transactions between users unless expressly stated. Lucid does not take title to items or assume liability for Artwork or for user actions.
                                    </p>
                                </li>
                                <br />
                                <li><b>Intellectual Property; Trademarks; No Endorsement</b>
                                    <p>
                                        Except for Artwork and any other user content, the Services, including software, design, text, images, graphics, logos, trademarks, service marks, audiovisual and other materials, and all associated intellectual property rights (<b>“Lucid Materials”</b>), are owned by Lucid or its licensors. You are granted a limited, revocable, non-exclusive, non-transferable, non-sublicensable license to access and use the Services for your personal or business purposes, subject to these Terms. No rights are granted except as expressly set forth herein. You may not remove, alter, or obscure any proprietary notices on the Platform.
                                        <br />
                                        <br />
                                        References to third-party names, marks, or content on the Platform do not constitute endorsement, sponsorship, or affiliation by Lucid.

                                    </p>
                                </li>
                                <br />
                                <li><b>Privacy; Data</b>
                                    <p>
                                        Our collection and use of personal data are described in our Privacy Policy at,______ which is incorporated into these Terms. You acknowledge that Lucid may process personal data in accordance with the Privacy Policy and applicable law. Depending on your location, you may have certain rights under applicable data protection laws, which are described in the Privacy Policy and can be exercised as set out there. You agree not to collect, store, or process personal data obtained from the Services except as necessary for permitted uses and in compliance with applicable law and these Terms.

                                        <br />

                                    </p>
                                </li>
                                <br />
                                <li><b>Disclaimers</b>
                                    <p>
                                        THE SERVICES ARE PROVIDED “AS IS” AND “AS AVAILABLE.” TO THE MAXIMUM EXTENT PERMITTED BY LAW, LUCID AND ITS AFFILIATES DISCLAIM ALL WARRANTIES, EXPRESS, IMPLIED, OR STATUTORY, INCLUDING ANY IMPLIED WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, TITLE, NON-INFRINGEMENT, AND ANY WARRANTIES ARISING FROM COURSE OF DEALING OR USAGE OF TRADE. LUCID DOES NOT WARRANT THAT THE SERVICES WILL BE UNINTERRUPTED, TIMELY, SECURE, OR ERROR-FREE; THAT DEFECTS WILL BE CORRECTED; OR THAT CONTENT WILL BE ACCURATE, RELIABLE, OR FREE OF HARMFUL COMPONENTS. SOME JURISDICTIONS DO NOT ALLOW THE EXCLUSION OF CERTAIN WARRANTIES; TO THE EXTENT REQUIRED BY LAW, SOME OF THE ABOVE EXCLUSIONS MAY NOT APPLY TO YOU.

                                        <br />
                                        <br />
                                        Lucid does not provide legal, tax, accounting, investment, or other professional advice. You are solely responsible

                                    </p>
                                </li>
                                <br />
                                <li><b>Indemnification</b>
                                    <p>
                                        You will indemnify, defend, and hold harmless Lucid and its affiliates, and their respective officers, directors, employees, contractors, agents, licensors, and service providers, from and against any and all claims, liabilities, damages, losses, costs, and expenses (including reasonable attorneys’ fees) arising out of or related to: (a) your access to or use of the Services; (b) any content, including Artwork, you make available through the Services; (c) your violation of these Terms or applicable law; (d) your infringement or misappropriation of any rights of a third party; or (e) any dispute between you and another user or third party. Lucid reserves the right to assume the exclusive defense and control of any matter subject to indemnification, and you agree to cooperate with Lucid in the defense.


                                    </p>
                                </li>
                                <br />
                                <li><b>Limitation of Liability</b>
                                    <p>
                                        TO THE MAXIMUM EXTENT PERMITTED BY LAW, IN NO EVENT SHALL LUCID OR ITS AFFILIATES BE LIABLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, EXEMPLARY, OR PUNITIVE DAMAGES, OR ANY LOSS OF PROFITS, REVENUES, GOODWILL, DATA, OR BUSINESS OPPORTUNITY, ARISING OUT OF OR RELATED TO THESE TERMS OR YOUR USE OF, OR INABILITY TO USE, THE SERVICES, WHETHER BASED IN CONTRACT, TORT (INCLUDING NEGLIGENCE), STRICT LIABILITY, OR OTHERWISE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGES.
                                        <br />
                                        <br />
                                        TO THE MAXIMUM EXTENT PERMITTED BY LAW, LUCID’S TOTAL CUMULATIVE LIABILITY FOR ALL CLAIMS ARISING OUT OF OR RELATED TO THESE TERMS OR THE SERVICES SHALL NOT EXCEED USD $100. SOME JURISDICTIONS DO NOT ALLOW LIMITATIONS ON IMPLIED WARRANTIES OR CERTAIN DAMAGES. IN SUCH JURISDICTIONS, OUR LIABILITY SHALL BE LIMITED TO THE MAXIMUM EXTENT PERMITTED BY LAW.


                                    </p>
                                </li>
                                <br />
                                <li><b>Export Controls; Sanctions</b>
                                    <p>
                                        You represent and warrant that you are not located in, under the control of, or a national or resident of any country or region subject to sanctions or embargoes; that you are not on any restricted party list; and that you will not use the Services to conduct or facilitate any transaction in violation of sanctions, export controls, or other trade restrictions. You will comply with all applicable export and import laws and regulations.
                                    </p>
                                </li>
                                <br />
                                <li><b>Communications; Electronic Notices</b>
                                    <p>
                                        By using our Services, you consent to receive communications from Lucid electronically, including by email, in-app messages, or by posting notices on the Services. You agree that all notices, disclosures, and other communications that we provide electronically satisfy any legal requirement that such communications be in writing, and that your electronic agreement is the same as your signature on paper.
                                    </p>
                                </li>
                                <br />
                                <li><b>Dispute Resolution; Governing Law; Venue</b>
                                    <p>
                                        Before initiating arbitration or litigation, you agree to first contact us at luci@lucidartintelligence.com to attempt to resolve your concern informally. If we cannot resolve the dispute within 30 days, either party may pursue the dispute as set forth below.
                                        <br />
                                        <br />To the fullest extent permitted by law, any dispute, claim, or controversy arising out of or relating to these Terms or the Services that cannot be resolved informally shall be resolved by binding individual arbitration, rather than in court, before a single arbitrator with relevant experience, administered by JAMS under its applicable consumer rules. The seat of arbitration shall be Detroit, Michigan, and the language shall be English. You and Lucid agree that each may bring claims against the other only in your or its individual capacity and not as a plaintiff or class member in any purported class, collective, or representative proceeding, and you each waive any right to a jury trial or to participate in a class action. The arbitrator shall have the authority to award relief only in favor of the individual party seeking relief and only to the extent necessary to resolve the individual claim.
                                        <br />
                                        <br />
                                        If you are a new user, you may opt out of this arbitration agreement (excluding the class action waiver) within 30 days after you first accept these Terms by sending an email to [●] with your name, the email address for your account, your username, and a request to opt out of arbitration. If you validly opt out, neither Lucid nor you will be required to arbitrate as a result of this or any prior version of the arbitration agreement, but the Terms will otherwise apply to you.

                                        <br />
                                        <br />
                                        If, within a 90-day period, 25 or more claimants submit notices of dispute or file arbitrations raising similar claims and are represented by the same or coordinated counsel, the disputes must be arbitrated in batches of up to 100 claimants each, with a single arbitrator and one set of arbitration fees per batch

                                        <br />
                                        <br />
                                        Either party may bring an individual claim in small claims court if the claim qualifies.
                                        <br />
                                        <br />
                                        Lucid will use reasonable efforts to notify you of material changes to this arbitration agreement at least 30 days before they become effective. You may reject future changes by emailing admin@lucidartintelligence.com within 30 days after you receive notice.
                                        <br />
                                        <br />
                                        These Terms and any dispute or claim arising out of or related to them or the Platform shall be governed by and construed in accordance with the laws of the State of Michigan, without regard to conflict of law principles.

                                    </p>
                                </li>
                                <br />
                                <li><b>Miscellaneous</b>
                                    <p>
                                        These Terms, together with any policies or supplemental terms incorporated by reference, constitute the entire agreement between you and Lucid regarding the Services and supersede all prior or contemporaneous agreements on that subject.
                                        <br />
                                        <br />
                                        If any provision of these Terms is held invalid or unenforceable, the remaining provisions will remain in full force and effect, and the invalid provision will be deemed modified to the minimum extent necessary to make it valid and enforceable.
                                        <br />
                                        <br />
                                        No waiver by Lucid of any term or condition shall be deemed a further or continuing waiver of such term or any other term. Any failure of Lucid to assert a right or provision under these Terms shall not constitute a waiver of such right or provision.
                                        <br />
                                        <br />
                                        You may not assign or transfer these Terms or any rights or obligations hereunder without Lucid’s prior written consent. Lucid may assign these Terms without restriction, including to an affiliate or in connection with a merger, acquisition, corporate reorganization, or sale of assets. Any attempted assignment in violation of this section shall be null and void.
                                        <br />
                                        <br />
                                        Nothing in these Terms creates any partnership, joint venture, employment, or agency relationship between you and Lucid.

                                    </p>
                                </li>
                                <br />
                                <li><b>Contact Us</b>
                                    <p>Questions, complaints, notices, or requests may be sent to luci@lucidartintelligence.com.</p>
                                </li>
                                <br />
                                <li><b>California Notice</b>
                                    <p>If you are a California resident, in accordance with Cal. Civ. Code § 1789.3, you may contact the Complaint Assistance Unit of the Division of Consumer Services of the California Department of Consumer Affairs at www.dca.ca.gov or by mail at 1625 North Market Blvd., Suite N 112, Sacramento, CA 95834, or by phone at (800) 952-5210.
                                    </p>
                                </li>

                            </li>

                        </ol>
                        <p className="mt-3">
                            By checking the box below, you confirm that you have read, understood, and agree to these terms and conditions.
                        </p>
                    </div>
                </div>

                <div className="pt-4 border-t border-gray-200">
                    <div className="flex justify-between items-center">
                        <Checkbox
                            id="terms-checkbox"
                            label="I agree to the terms and conditions"
                            checked={acceptedTerms}
                            onChange={(e) => setAcceptedTerms(e.target.checked)}
                            labelPosition="right"
                        />
                        <Button
                            type="button"
                            variant="primary"
                            size="lg"
                            disabled={!acceptedTerms || mutation.isPending}
                            onClick={handleAccept}
                        >
                            {mutation.isPending ? "Accepting..." : "Continue"}
                        </Button>
                    </div>
                    {!acceptedTerms && (
                        <p className="mt-2 text-sm text-red-600">You must accept the terms and conditions to continue.</p>
                    )}
                </div>
            </div>
        </div>
    );
}

