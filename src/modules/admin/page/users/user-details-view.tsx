"use client";

import { UserDetails } from "@/api/admin/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
    User as UserIcon,
    ShoppingCart,
    Heart,
    Flag,
    FileText,
    Image as ImageIcon,
    Calendar,
    Mail,
    MapPin,
    Globe,
    Twitter,
    Instagram,
    Facebook,
    Youtube,
    Music,
    Eye
} from "lucide-react";
import Image from "next/image";
import { format } from "date-fns";
import { Loader } from "@/components/ui/loaders";

interface UserDetailsViewProps {
    userDetails: UserDetails;
    isLoading?: boolean;
}

export default function UserDetailsView({ userDetails, isLoading }: UserDetailsViewProps) {
    if (isLoading) {
        return (
            <div className="flex items-center justify-center p-8">
                <Loader />
            </div>
        );
    }

    const { personalDetails, stats, reportedArtworks, favoriteArts, artistApplication, cartItems, cartSummary, artworks } = userDetails;

    return (
        <div className="space-y-6">
            {/* Personal Details Card */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <UserIcon className="h-5 w-5" />
                        Personal Details
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="flex items-start gap-4">
                        {personalDetails.avtarUrl ? (
                            <div className="relative w-24 h-24 rounded-full overflow-hidden border-2 border-primary/20 flex-shrink-0">
                                <Image
                                    src={personalDetails.avtarUrl}
                                    alt={personalDetails.username}
                                    fill
                                    className="object-cover"
                                />
                            </div>
                        ) : (
                            <div className="w-24 h-24 rounded-full bg-muted flex items-center justify-center border-2 border-primary/20">
                                <UserIcon className="h-12 w-12 text-muted-foreground" />
                            </div>
                        )}
                        <div className="flex-1">
                            <div className="flex items-center gap-3 mb-2">
                                <h3 className="text-xl font-bold">{personalDetails.username}</h3>
                                <Badge variant={personalDetails.isVerified ? "default" : "secondary"}>
                                    {personalDetails.isVerified ? "Verified" : "Unverified"}
                                </Badge>
                                <Badge variant={personalDetails.status === 'active' ? 'default' : personalDetails.status === 'suspended' ? 'destructive' : 'outline'}>
                                    {personalDetails.status}
                                </Badge>
                            </div>
                            <div className="space-y-1 text-sm text-muted-foreground">
                                <div className="flex items-center gap-2">
                                    <Mail className="h-4 w-4" />
                                    <a href={`mailto:${personalDetails.email}`} className="hover:underline">
                                        {personalDetails.email}
                                    </a>
                                </div>
                                {personalDetails.location && (
                                    <div className="flex items-center gap-2">
                                        <MapPin className="h-4 w-4" />
                                        {personalDetails.location}
                                    </div>
                                )}
                                <div className="flex items-center gap-2">
                                    <Calendar className="h-4 w-4" />
                                    Joined {format(new Date(personalDetails.createdAt), 'MMM dd, yyyy')}
                                </div>
                            </div>
                        </div>
                    </div>

                    {personalDetails.bio && (
                        <>
                            <Separator />
                            <div>
                                <p className="text-sm font-medium mb-1">Bio</p>
                                <p className="text-sm text-muted-foreground">{personalDetails.bio}</p>
                            </div>
                        </>
                    )}

                    {personalDetails.socialLinks && (
                        <>
                            <Separator />
                            <div>
                                <p className="text-sm font-medium mb-2">Social Links</p>
                                <div className="flex flex-wrap gap-3">
                                    {personalDetails.socialLinks.website && (
                                        <a href={personalDetails.socialLinks.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-sm text-primary hover:underline">
                                            <Globe className="h-4 w-4" />
                                            Website
                                        </a>
                                    )}
                                    {personalDetails.socialLinks.twitter && (
                                        <a href={`https://twitter.com/${personalDetails.socialLinks.twitter}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-sm text-primary hover:underline">
                                            <Twitter className="h-4 w-4" />
                                            Twitter
                                        </a>
                                    )}
                                    {personalDetails.socialLinks.instagram && (
                                        <a href={`https://instagram.com/${personalDetails.socialLinks.instagram}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-sm text-primary hover:underline">
                                            <Instagram className="h-4 w-4" />
                                            Instagram
                                        </a>
                                    )}
                                    {personalDetails.socialLinks.facebook && (
                                        <a href={`https://facebook.com/${personalDetails.socialLinks.facebook}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-sm text-primary hover:underline">
                                            <Facebook className="h-4 w-4" />
                                            Facebook
                                        </a>
                                    )}
                                    {personalDetails.socialLinks.youtube && (
                                        <a href={`https://youtube.com/${personalDetails.socialLinks.youtube}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-sm text-primary hover:underline">
                                            <Youtube className="h-4 w-4" />
                                            YouTube
                                        </a>
                                    )}
                                    {personalDetails.socialLinks.tiktok && (
                                        <a href={`https://tiktok.com/@${personalDetails.socialLinks.tiktok}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-sm text-primary hover:underline">
                                            <Music className="h-4 w-4" />
                                            TikTok
                                        </a>
                                    )}
                                </div>
                            </div>
                        </>
                    )}
                </CardContent>
            </Card>

            {/* Stats Card */}
            <Card>
                <CardHeader>
                    <CardTitle>Statistics</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {personalDetails.role === 'artist' && (
                            <>
                                <div className="text-center p-4 bg-muted rounded-lg">
                                    <div className="text-2xl font-bold">{stats.artworksCount}</div>
                                    <div className="text-sm text-muted-foreground">Artworks</div>
                                </div>
                                <div className="text-center p-4 bg-muted rounded-lg">
                                    <div className="text-2xl font-bold">{stats.reportsCount}</div>
                                    <div className="text-sm text-muted-foreground">Reports</div>
                                </div>
                                <div className="text-center p-4 bg-muted rounded-lg">
                                    <div className="text-2xl font-bold">{stats.favoritesCount}</div>
                                    <div className="text-sm text-muted-foreground">Favorites</div>
                                </div>
                                <div className="text-center p-4 bg-muted rounded-lg">
                                    <div className="text-2xl font-bold">{stats.cartItemsCount}</div>
                                    <div className="text-sm text-muted-foreground">Cart Items</div>
                                </div>
                            </>
                        )}
                        {personalDetails.role === 'buyer' && (
                            <>
                                <div className="text-center p-4 bg-muted rounded-lg">
                                    <div className="text-2xl font-bold">{stats.reportsCount}</div>
                                    <div className="text-sm text-muted-foreground">Reports</div>
                                </div>
                                <div className="text-center p-4 bg-muted rounded-lg">
                                    <div className="text-2xl font-bold">{stats.favoritesCount}</div>
                                    <div className="text-sm text-muted-foreground">Favorites</div>
                                </div>
                                <div className="text-center p-4 bg-muted rounded-lg">
                                    <div className="text-2xl font-bold">{stats.cartItemsCount}</div>
                                    <div className="text-sm text-muted-foreground">Cart Items</div>
                                </div>
                            </>
                        )}
                    </div>
                </CardContent>
            </Card>

            {/* Artist Artworks Section */}
            {personalDetails.role === 'artist' && artworks && artworks.length > 0 && (
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <ImageIcon className="h-5 w-5" />
                            Artworks ({artworks.length})
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                            {artworks.map((artwork) => (
                                <Card key={artwork.id} className="overflow-hidden">
                                    {artwork.thumbnail && (
                                        <div className="relative w-full aspect-square">
                                            <Image
                                                src={artwork.thumbnail}
                                                alt={artwork.title}
                                                fill
                                                className="object-cover"
                                            />
                                        </div>
                                    )}
                                    <CardContent className="p-4">
                                        <h4 className="font-medium text-sm truncate mb-1">{artwork.title}</h4>
                                        <div className="flex items-center gap-2 mb-2">
                                            <Badge variant={artwork.status === 'published' ? 'default' : artwork.status === 'draft' ? 'secondary' : 'outline'} className="text-xs">
                                                {artwork.status}
                                            </Badge>
                                        </div>
                                        {artwork.price && (
                                            <p className="text-sm font-semibold">
                                                {artwork.currency} {artwork.price}
                                            </p>
                                        )}
                                        <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                                            {artwork.viewsCount !== undefined && (
                                                <span className="flex items-center gap-1">
                                                    <Eye className="h-3.5 w-3.5" />
                                                    {artwork.viewsCount}
                                                </span>
                                            )}
                                            {artwork.savesCount !== undefined && (
                                                <span className="flex items-center gap-1">
                                                    <Heart className="h-3.5 w-3.5" />
                                                    {artwork.savesCount}
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-xs text-muted-foreground mt-2">
                                            {format(new Date(artwork.createdAt), 'MMM dd, yyyy')}
                                        </p>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* Sections for different data */}
            {/* Reported Artworks Section */}
            {(reportedArtworks && reportedArtworks.length > 0) && (
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Flag className="h-5 w-5" />
                            Reported Artworks ({reportedArtworks.length})
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        {reportedArtworks.length === 0 ? (
                            <div className="py-8 text-center text-muted-foreground">
                                No reported artworks
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {reportedArtworks.map((report) => (
                                    <div key={report.id} className="p-4 border rounded-lg">
                                        <div className="space-y-4">
                                            <div className="flex items-start justify-between">
                                                <div>
                                                    <div className="flex items-center gap-2 mb-2">
                                                        <Badge variant={report.status === 'resolved' ? 'default' : report.status === 'dismissed' ? 'secondary' : 'outline'}>
                                                            {report.status}
                                                        </Badge>
                                                        <span className="text-sm font-medium">{report.reason}</span>
                                                    </div>
                                                    {report.description && (
                                                        <p className="text-sm text-muted-foreground">{report.description}</p>
                                                    )}
                                                </div>
                                                <span className="text-xs text-muted-foreground">
                                                    {format(new Date(report.createdAt), 'MMM dd, yyyy')}
                                                </span>
                                            </div>
                                            {report.artwork && (
                                                <>
                                                    <Separator />
                                                    <div className="flex gap-4">
                                                        {report.artwork.thumbnail && (
                                                            <div className="relative w-20 h-20 rounded overflow-hidden flex-shrink-0">
                                                                <Image
                                                                    src={report.artwork.thumbnail}
                                                                    alt={report.artwork.title}
                                                                    fill
                                                                    className="object-cover"
                                                                />
                                                            </div>
                                                        )}
                                                        <div className="flex-1">
                                                            <h4 className="font-medium">{report.artwork.title}</h4>
                                                            {report.artwork.artist && (
                                                                <p className="text-sm text-muted-foreground">
                                                                    by {report.artwork.artist.username}
                                                                </p>
                                                            )}
                                                        </div>
                                                    </div>
                                                </>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>
            )}

            {/* Favorite Arts Section */}
            {(favoriteArts && favoriteArts.length > 0) && (
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Heart className="h-5 w-5" />
                            Favorite Arts ({favoriteArts.length})
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        {favoriteArts.length === 0 ? (
                            <div className="py-8 text-center text-muted-foreground">
                                No favorite artworks
                            </div>
                        ) : (
                            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                                {favoriteArts.map((artwork) => (
                                    <Card key={artwork.id} className="overflow-hidden">
                                        {artwork.thumbnail && (
                                            <div className="relative w-full aspect-square">
                                                <Image
                                                    src={artwork.thumbnail}
                                                    alt={artwork.title}
                                                    fill
                                                    className="object-cover"
                                                />
                                            </div>
                                        )}
                                        <CardContent className="p-4">
                                            <h4 className="font-medium text-sm truncate">{artwork.title}</h4>
                                            {artwork.artist && (
                                                <p className="text-xs text-muted-foreground truncate">
                                                    by {artwork.artist.username}
                                                </p>
                                            )}
                                            {artwork.price && (
                                                <p className="text-sm font-semibold mt-2">
                                                    {artwork.currency} {artwork.price}
                                                </p>
                                            )}
                                        </CardContent>
                                    </Card>
                                ))}
                            </div>
                        )}
                    </CardContent>
                </Card>
            )}

            {/* Cart Items Section */}
            {(cartItems && cartItems.length > 0) && (
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <ShoppingCart className="h-5 w-5" />
                            Cart Items ({cartItems.length})
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        {cartItems.length === 0 ? (
                            <div className="py-8 text-center text-muted-foreground">
                                Cart is empty
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {cartItems.map((item) => (
                                    <div key={item.id} className="p-4 border rounded-lg">
                                        <div className="flex gap-4">
                                            {item.thumbnailUrl && (
                                                <div className="relative w-20 h-20 rounded overflow-hidden flex-shrink-0">
                                                    <Image
                                                        src={item.thumbnailUrl}
                                                        alt={item.artworkTitle}
                                                        fill
                                                        className="object-cover"
                                                    />
                                                </div>
                                            )}
                                            <div className="flex-1">
                                                <h4 className="font-medium">{item.artworkTitle}</h4>
                                                {item.artwork?.artist && (
                                                    <p className="text-sm text-muted-foreground">
                                                        by {item.artwork.artist.username}
                                                    </p>
                                                )}
                                                {item.license && (
                                                    <p className="text-sm text-muted-foreground">
                                                        License: {item.license.name} ({item.license.type})
                                                    </p>
                                                )}
                                                <div className="flex items-center gap-4 mt-2">
                                                    <span className="text-sm">Qty: {item.quantity}</span>
                                                    <span className="text-sm font-semibold">
                                                        {item.currency} {item.unitPrice * item.quantity}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                                {cartSummary && (
                                    <div className="p-4 border rounded-lg bg-muted">
                                        <div className="space-y-2">
                                            <div className="flex justify-between">
                                                <span>Subtotal:</span>
                                                <span>{cartSummary.currency} {cartSummary.subtotal}</span>
                                            </div>
                                            {cartSummary.discountTotal > 0 && (
                                                <div className="flex justify-between text-muted-foreground">
                                                    <span>Discount:</span>
                                                    <span>-{cartSummary.currency} {cartSummary.discountTotal}</span>
                                                </div>
                                            )}
                                            <Separator />
                                            <div className="flex justify-between font-semibold">
                                                <span>Total:</span>
                                                <span>{cartSummary.currency} {cartSummary.total}</span>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}
                    </CardContent>
                </Card>
            )}

            {/* Artist Application Section - Only show if application exists and has at least one section with data */}
            {artistApplication && (
                (() => {
                    const hasBasicInfo = artistApplication.basicInfo && (
                        artistApplication.basicInfo.fullName ||
                        artistApplication.basicInfo.email ||
                        artistApplication.basicInfo.location ||
                        artistApplication.basicInfo.bio
                    );
                    const hasSampleWorks = artistApplication.sampleWorks && artistApplication.sampleWorks.length > 0;
                    const hasQuestionnaire = artistApplication.questionnaireAnswers && artistApplication.questionnaireAnswers.length > 0;

                    // Only show section if at least one subsection has data
                    if (!hasBasicInfo && !hasSampleWorks && !hasQuestionnaire) {
                        return null;
                    }

                    return (
                        <Card>
                            <CardHeader>
                                <div className="flex items-center justify-between">
                                    <CardTitle className="flex items-center gap-2">
                                        <FileText className="h-5 w-5" />
                                        Artist Application ({artistApplication.status})
                                    </CardTitle>
                                    <Badge variant={artistApplication.status === 'approved' ? 'default' : artistApplication.status === 'rejected' ? 'destructive' : 'outline'}>
                                        {artistApplication.status}
                                    </Badge>
                                </div>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-6">
                                    {/* Basic Information Section */}
                                    {artistApplication.basicInfo && (
                                        <div>
                                            <h4 className="text-lg font-semibold mb-4 flex items-center gap-2">
                                                <UserIcon className="h-5 w-5" />
                                                Basic Information
                                            </h4>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-muted rounded-lg">
                                                <div>
                                                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">Full Name</p>
                                                    <p className="text-sm font-medium">{artistApplication.basicInfo.fullName}</p>
                                                </div>
                                                <div>
                                                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">Email</p>
                                                    <a href={`mailto:${artistApplication.basicInfo.email}`} className="text-sm text-primary hover:underline">
                                                        {artistApplication.basicInfo.email}
                                                    </a>
                                                </div>
                                                {artistApplication.basicInfo.phone && (
                                                    <div>
                                                        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">Phone</p>
                                                        <p className="text-sm">{artistApplication.basicInfo.phone}</p>
                                                    </div>
                                                )}
                                                <div>
                                                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">Location</p>
                                                    <p className="text-sm">{artistApplication.basicInfo.location}</p>
                                                </div>
                                                {artistApplication.basicInfo.website && (
                                                    <div>
                                                        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">Website</p>
                                                        <a href={artistApplication.basicInfo.website} target="_blank" rel="noopener noreferrer" className="text-sm text-primary hover:underline flex items-center gap-1">
                                                            <Globe className="h-3 w-3" />
                                                            {artistApplication.basicInfo.website}
                                                        </a>
                                                    </div>
                                                )}
                                                <div className="md:col-span-2">
                                                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">Bio</p>
                                                    <p className="text-sm leading-relaxed">{artistApplication.basicInfo.bio}</p>
                                                </div>
                                                {artistApplication.basicInfo.socialLinks && (
                                                    <div className="md:col-span-2">
                                                        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">Social Links</p>
                                                        <div className="flex flex-wrap gap-3">
                                                            {artistApplication.basicInfo.socialLinks.instagram && (
                                                                <a href={`https://instagram.com/${artistApplication.basicInfo.socialLinks.instagram}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-sm text-primary hover:underline">
                                                                    <Instagram className="h-4 w-4" />
                                                                    Instagram
                                                                </a>
                                                            )}
                                                            {artistApplication.basicInfo.socialLinks.twitter && (
                                                                <a href={`https://twitter.com/${artistApplication.basicInfo.socialLinks.twitter}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-sm text-primary hover:underline">
                                                                    <Twitter className="h-4 w-4" />
                                                                    Twitter
                                                                </a>
                                                            )}
                                                            {artistApplication.basicInfo.socialLinks.facebook && (
                                                                <a href={`https://facebook.com/${artistApplication.basicInfo.socialLinks.facebook}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-sm text-primary hover:underline">
                                                                    <Facebook className="h-4 w-4" />
                                                                    Facebook
                                                                </a>
                                                            )}
                                                            {artistApplication.basicInfo.socialLinks.youtube && (
                                                                <a href={`https://youtube.com/${artistApplication.basicInfo.socialLinks.youtube}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-sm text-primary hover:underline">
                                                                    <Youtube className="h-4 w-4" />
                                                                    YouTube
                                                                </a>
                                                            )}
                                                            {artistApplication.basicInfo.socialLinks.tiktok && (
                                                                <a href={`https://tiktok.com/@${artistApplication.basicInfo.socialLinks.tiktok}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-sm text-primary hover:underline">
                                                                    <Music className="h-4 w-4" />
                                                                    TikTok
                                                                </a>
                                                            )}
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    )}

                                    {/* Sample Works Section */}
                                    {artistApplication.sampleWorks && artistApplication.sampleWorks.length > 0 && (
                                        <div>
                                            <Separator />
                                            <h4 className="text-lg font-semibold mb-4 flex items-center gap-2 mt-6">
                                                <ImageIcon className="h-5 w-5" />
                                                Sample Works ({artistApplication.sampleWorks.length})
                                            </h4>
                                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                                {artistApplication.sampleWorks.map((work, idx) => (
                                                    <Card key={idx} className="overflow-hidden">
                                                        <div className="relative w-full aspect-square">
                                                            <Image
                                                                src={work.file.url}
                                                                alt={work.title}
                                                                fill
                                                                className="object-cover"
                                                            />
                                                        </div>
                                                        <CardContent className="p-4">
                                                            <h5 className="font-semibold text-base mb-2">{work.title}</h5>
                                                            <p className="text-sm text-muted-foreground mb-3 leading-relaxed">{work.description}</p>
                                                            <div className="space-y-2">
                                                                <div>
                                                                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">Theme</p>
                                                                    <p className="text-sm">{work.theme}</p>
                                                                </div>
                                                                {work.tags && work.tags.length > 0 && (
                                                                    <div>
                                                                        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">Tags</p>
                                                                        <div className="flex flex-wrap gap-1">
                                                                            {work.tags.map((tag, tagIdx) => (
                                                                                <Badge key={tagIdx} variant="secondary" className="text-xs">
                                                                                    {tag}
                                                                                </Badge>
                                                                            ))}
                                                                        </div>
                                                                    </div>
                                                                )}
                                                            </div>
                                                        </CardContent>
                                                    </Card>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {/* Questionnaire Answers Section */}
                                    {artistApplication.questionnaireAnswers && artistApplication.questionnaireAnswers.length > 0 && (
                                        <div>
                                            <Separator />
                                            <h4 className="text-lg font-semibold mb-4 flex items-center gap-2 mt-6">
                                                <FileText className="h-5 w-5" />
                                                Questionnaire Answers ({artistApplication.questionnaireAnswers.length})
                                            </h4>
                                            <div className="space-y-4">
                                                {artistApplication.questionnaireAnswers.map((answer, idx) => {
                                                    // Helper function to format answer text (convert snake_case to Title Case)
                                                    const formatAnswerText = (text: string): string => {
                                                        return text
                                                            .split('_')
                                                            .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
                                                            .join(' ');
                                                    };

                                                    // Helper function to format question type badge
                                                    const getQuestionTypeLabel = (type: string): string => {
                                                        const labels: Record<string, string> = {
                                                            'text': 'Text',
                                                            'multiple_choice': 'Multiple Choice',
                                                            'rating': 'Rating',
                                                            'boolean': 'Yes/No'
                                                        };
                                                        return labels[type] || type;
                                                    };

                                                    // Format answer based on type
                                                    const renderAnswer = () => {
                                                        if (answer.questionType === 'boolean') {
                                                            const boolValue = typeof answer.answer === 'string'
                                                                ? answer.answer.toLowerCase() === 'true'
                                                                : Boolean(answer.answer);
                                                            return (
                                                                <div className="flex items-center gap-2">
                                                                    <div className={`w-3 h-3 rounded-full ${boolValue ? 'bg-green-500' : 'bg-red-500'}`} />
                                                                    <p className="text-sm font-semibold">
                                                                        {boolValue ? 'Yes' : 'No'}
                                                                    </p>
                                                                </div>
                                                            );
                                                        } else if (answer.questionType === 'rating') {
                                                            const rating = typeof answer.answer === 'string'
                                                                ? parseInt(answer.answer)
                                                                : Number(answer.answer);
                                                            return (
                                                                <div className="flex items-center gap-3">
                                                                    <div className="flex items-center gap-1">
                                                                        {[...Array(5)].map((_, i) => (
                                                                            <span
                                                                                key={i}
                                                                                className={`text-lg ${i < rating ? 'text-yellow-500' : 'text-gray-300'}`}
                                                                            >
                                                                                ★
                                                                            </span>
                                                                        ))}
                                                                    </div>
                                                                    <span className="text-sm font-semibold text-muted-foreground">
                                                                        ({rating} out of 5)
                                                                    </span>
                                                                </div>
                                                            );
                                                        } else if (Array.isArray(answer.answer)) {
                                                            return (
                                                                <div className="space-y-2">
                                                                    <div className="flex flex-wrap gap-2">
                                                                        {answer.answer.map((item, itemIdx) => (
                                                                            <Badge
                                                                                key={itemIdx}
                                                                                variant="secondary"
                                                                                className="text-sm px-3 py-1.5 font-medium"
                                                                            >
                                                                                {formatAnswerText(String(item))}
                                                                            </Badge>
                                                                        ))}
                                                                    </div>
                                                                    {answer.answer.length > 0 && (
                                                                        <p className="text-xs text-muted-foreground mt-2">
                                                                            {answer.answer.length} {answer.answer.length === 1 ? 'option' : 'options'} selected
                                                                        </p>
                                                                    )}
                                                                </div>
                                                            );
                                                        } else {
                                                            const answerText = String(answer.answer);
                                                            // Check if it's a snake_case format that needs formatting
                                                            const formattedText = answerText.includes('_')
                                                                ? formatAnswerText(answerText)
                                                                : answerText;

                                                            return (
                                                                <div className="p-3 bg-muted rounded-lg border">
                                                                    <p className="text-sm leading-relaxed whitespace-pre-wrap">
                                                                        {formattedText}
                                                                    </p>
                                                                </div>
                                                            );
                                                        }
                                                    };

                                                    return (
                                                        <Card key={idx} className="overflow-hidden">
                                                            <CardContent className="p-5">
                                                                <div className="space-y-4">
                                                                    {/* Question Header */}
                                                                    <div className="flex items-start justify-between gap-4">
                                                                        <div className="flex-1">
                                                                            <div className="flex items-center gap-2 mb-2">
                                                                                <span className="text-xs font-semibold text-muted-foreground bg-muted px-2 py-1 rounded">
                                                                                    Question {idx + 1}
                                                                                </span>
                                                                                <Badge variant="outline" className="text-xs font-medium">
                                                                                    {getQuestionTypeLabel(answer.questionType)}
                                                                                </Badge>
                                                                            </div>
                                                                            <h5 className="font-semibold text-base leading-snug pr-4">
                                                                                {answer.question}
                                                                            </h5>
                                                                        </div>
                                                                    </div>

                                                                    <Separator />

                                                                    {/* Answer Section */}
                                                                    <div>
                                                                        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-3">
                                                                            Answer
                                                                        </p>
                                                                        {renderAnswer()}
                                                                    </div>
                                                                </div>
                                                            </CardContent>
                                                        </Card>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    )}

                                    {/* Admin Review Section */}
                                    {(artistApplication.adminNotes || artistApplication.reviewedBy) && (
                                        <div>
                                            <Separator />
                                            <h4 className="text-lg font-semibold mb-4 flex items-center gap-2 mt-6">
                                                Admin Review
                                            </h4>
                                            <div className="space-y-3 p-4 bg-muted rounded-lg">
                                                {artistApplication.adminNotes && (
                                                    <div>
                                                        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">Admin Notes</p>
                                                        <p className="text-sm leading-relaxed whitespace-pre-wrap">{artistApplication.adminNotes}</p>
                                                    </div>
                                                )}
                                                {artistApplication.reviewedBy && (
                                                    <div>
                                                        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">Reviewed By</p>
                                                        <p className="text-sm">
                                                            {artistApplication.reviewedBy.username} ({artistApplication.reviewedBy.email})
                                                            {artistApplication.reviewedAt && (
                                                                <span className="text-muted-foreground ml-2">
                                                                    on {format(new Date(artistApplication.reviewedAt), 'MMM dd, yyyy HH:mm')}
                                                                </span>
                                                            )}
                                                        </p>
                                                    </div>
                                                )}
                                                {artistApplication.submittedAt && (
                                                    <div>
                                                        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-1">Submitted At</p>
                                                        <p className="text-sm text-muted-foreground">
                                                            {format(new Date(artistApplication.submittedAt), 'MMM dd, yyyy HH:mm')}
                                                        </p>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    );
                })()
            )}
        </div>
    );
}

