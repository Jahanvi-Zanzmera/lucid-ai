// "use client";

// import React, { useState } from "react";
// import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
// import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
// import { Shield, Users, FileText, BarChart3 } from "lucide-react";
// import LicensesTable from "./licenses-table";
// import LicenseAssignmentsTable from "./license-assignments-page";
// import LicenseStatsComponent from "./license-stats";
// import LicenseAssignmentStatsComponent from "./license-assignment-stats";

// export default function LicensesPage() {
//     const [activeTab, setActiveTab] = useState("templates");

//     return (
//         <div className="space-y-6">
//             {/* Header */}
//             <div className="flex items-center justify-between">
//                 <div>
//                     <h1 className="text-3xl font-bold tracking-tight">License Management</h1>
//                     <p className="text-muted-foreground">
//                         Manage license templates and assignments
//                     </p>
//                 </div>
//             </div>

//             {/* Stats Overview */}
//             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
//                 <Card>
//                     <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
//                         <CardTitle className="text-sm font-medium">License Templates</CardTitle>
//                         <Shield className="h-4 w-4 text-muted-foreground" />
//                     </CardHeader>
//                     <CardContent>
//                         <div className="text-2xl font-bold">Templates</div>
//                         <p className="text-xs text-muted-foreground">
//                             Reusable license configurations
//                         </p>
//                     </CardContent>
//                 </Card>

//                 <Card>
//                     <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
//                         <CardTitle className="text-sm font-medium">License Assignments</CardTitle>
//                         <Users className="h-4 w-4 text-muted-foreground" />
//                     </CardHeader>
//                     <CardContent>
//                         <div className="text-2xl font-bold">Assignments</div>
//                         <p className="text-xs text-muted-foreground">
//                             Active license assignments to users
//                         </p>
//                     </CardContent>
//                 </Card>
//             </div>

//             {/* Main Content Tabs */}
//             <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
//                 <TabsList className="grid w-full grid-cols-4">
//                     <TabsTrigger value="templates" className="flex items-center gap-2">
//                         <Shield className="h-4 w-4" />
//                         Templates
//                     </TabsTrigger>
//                     <TabsTrigger value="assignments" className="flex items-center gap-2">
//                         <Users className="h-4 w-4" />
//                         Assignments
//                     </TabsTrigger>
//                     <TabsTrigger value="template-stats" className="flex items-center gap-2">
//                         <BarChart3 className="h-4 w-4" />
//                         Template Stats
//                     </TabsTrigger>
//                     <TabsTrigger value="assignment-stats" className="flex items-center gap-2">
//                         <FileText className="h-4 w-4" />
//                         Assignment Stats
//                     </TabsTrigger>
//                 </TabsList>

//                 <TabsContent value="templates" className="space-y-4">
//                     <Card>
//                         <CardHeader>
//                             <CardTitle className="flex items-center gap-2">
//                                 <Shield className="h-5 w-5" />
//                                 License Templates
//                             </CardTitle>
//                             <p className="text-sm text-muted-foreground">
//                                 Manage reusable license templates with Content License Agreement terms
//                             </p>
//                         </CardHeader>
//                         <CardContent>
//                             <LicensesTable />
//                         </CardContent>
//                     </Card>
//                 </TabsContent>

//                 <TabsContent value="assignments" className="space-y-4">
//                     <Card>
//                         <CardHeader>
//                             <CardTitle className="flex items-center gap-2">
//                                 <Users className="h-5 w-5" />
//                                 License Assignments
//                             </CardTitle>
//                             <p className="text-sm text-muted-foreground">
//                                 View and manage license assignments with artwork, artist, and buyer details
//                             </p>
//                         </CardHeader>
//                         <CardContent>
//                             <LicenseAssignmentsTable />
//                         </CardContent>
//                     </Card>
//                 </TabsContent>

//                 <TabsContent value="template-stats" className="space-y-4">
//                     <Card>
//                         <CardHeader>
//                             <CardTitle className="flex items-center gap-2">
//                                 <BarChart3 className="h-5 w-5" />
//                                 Template Statistics
//                             </CardTitle>
//                             <p className="text-sm text-muted-foreground">
//                                 Analytics and insights for license templates
//                             </p>
//                         </CardHeader>
//                         <CardContent>
//                             <LicenseStatsComponent />
//                         </CardContent>
//                     </Card>
//                 </TabsContent>

//                 <TabsContent value="assignment-stats" className="space-y-4">
//                     <Card>
//                         <CardHeader>
//                             <CardTitle className="flex items-center gap-2">
//                                 <FileText className="h-5 w-5" />
//                                 Assignment Statistics
//                             </CardTitle>
//                             <p className="text-sm text-muted-foreground">
//                                 Analytics and insights for license assignments
//                             </p>
//                         </CardHeader>
//                         <CardContent>
//                             <LicenseAssignmentStatsComponent />
//                         </CardContent>
//                     </Card>
//                 </TabsContent>
//             </Tabs>
//         </div>
//     );
// }
