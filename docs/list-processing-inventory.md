# MTBOSS list-processing inventory

Static audit of 2613 source files. Signals require semantic review; this is not a claim that every occurrence is a defect or has been optimized. Static configuration, form rows, detail endpoints and exports may legitimately differ from list APIs.

| File | Type | Review signals |
| --- | --- | --- |
| src/app/About-us/TeamPage.jsx | Client | review client filter; review slice (may be string/static); review cancellation |
| src/app/agent/AgentClient.jsx | Client | review client filter; review slice (may be string/static); review cancellation |
| src/app/agent/dashboard/page.jsx | Client | review client filter; review client sort; review slice (may be string/static); review cancellation |
| src/app/api/admin/agent-tasks/route.js | API | review list/detail/aggregate intent; wide selection |
| src/app/api/admin/agents/[id]/workspace/route.js | API | pagination/bounded-query signal; wide selection |
| src/app/api/admin/blogs/reviews/route.js | API | pagination/bounded-query signal |
| src/app/api/admin/bookings/route.js | API | pagination/bounded-query signal |
| src/app/api/admin/cashback/rules/route.js | API | review list/detail/aggregate intent; wide selection |
| src/app/api/admin/cashback/settings/route.js | API | review list/detail/aggregate intent |
| src/app/api/admin/customers/[id]/orders/route.js | API | review list/detail/aggregate intent |
| src/app/api/admin/customers/[id]/route.js | API | review list/detail/aggregate intent |
| src/app/api/admin/franchise/content/route.js | API | review list/detail/aggregate intent |
| src/app/api/admin/franchise/models/route.js | API | review list/detail/aggregate intent |
| src/app/api/admin/lead-management/route.js | API | pagination/bounded-query signal; wide selection |
| src/app/api/admin/orders/cities/route.js | API | review list/detail/aggregate intent |
| src/app/api/admin/orders/route.js | API | pagination/bounded-query signal |
| src/app/api/admin/orders/[id]/pdf/route.js | API | review list/detail/aggregate intent |
| src/app/api/admin/orders/[id]/route.js | API | review list/detail/aggregate intent |
| src/app/api/admin/packages/plans/route.js | API | review list/detail/aggregate intent |
| src/app/api/admin/packages/route.js | API | review list/detail/aggregate intent |
| src/app/api/admin/payu/recheck/route.js | API | pagination/bounded-query signal; wide selection |
| src/app/api/admin/private-registration-coupons/route.js | API | pagination/bounded-query signal; wide selection |
| src/app/api/admin/private-registration-coupons/[id]/route.js | API | pagination/bounded-query signal; wide selection |
| src/app/api/admin/product-approvals/route.js | API | pagination/bounded-query signal |
| src/app/api/admin/project-management/alerts/route.js | API | review list/detail/aggregate intent |
| src/app/api/admin/project-management/attendance/route.js | API | pagination/bounded-query signal; wide selection; review empty-page count |
| src/app/api/admin/project-management/audit-log/route.js | API | pagination/bounded-query signal; wide selection; review empty-page count |
| src/app/api/admin/project-management/benchmarks/calculator-comparison/route.js | API | pagination/bounded-query signal |
| src/app/api/admin/project-management/benchmarks/calculator-overrides/route.js | API | pagination/bounded-query signal |
| src/app/api/admin/project-management/benchmarks/estimate/export-pdf/route.js | API | review list/detail/aggregate intent |
| src/app/api/admin/project-management/benchmarks/price-trends/route.js | API | review list/detail/aggregate intent |
| src/app/api/admin/project-management/benchmarks/projects/route.js | API | pagination/bounded-query signal |
| src/app/api/admin/project-management/benchmarks/rate-summary/route.js | API | review list/detail/aggregate intent |
| src/app/api/admin/project-management/commissions/route.js | API | pagination/bounded-query signal; wide selection; review empty-page count |
| src/app/api/admin/project-management/contractors/route.js | API | pagination/bounded-query signal |
| src/app/api/admin/project-management/dashboard/route.js | API | review list/detail/aggregate intent; wide selection |
| src/app/api/admin/project-management/export/expense-summary/route.js | API | pagination/bounded-query signal |
| src/app/api/admin/project-management/export/material-stock/route.js | API | pagination/bounded-query signal |
| src/app/api/admin/project-management/export/party-statement/route.js | API | pagination/bounded-query signal; wide selection |
| src/app/api/admin/project-management/export/project-report/route.js | API | pagination/bounded-query signal; wide selection |
| src/app/api/admin/project-management/export/vendor-balance/route.js | API | pagination/bounded-query signal |
| src/app/api/admin/project-management/export/vendor-statement/route.js | API | pagination/bounded-query signal; wide selection |
| src/app/api/admin/project-management/labor/attendance/route.js | API | pagination/bounded-query signal; wide selection |
| src/app/api/admin/project-management/labor/payments/route.js | API | pagination/bounded-query signal; wide selection; review empty-page count |
| src/app/api/admin/project-management/labor/route.js | API | pagination/bounded-query signal; wide selection; review empty-page count |
| src/app/api/admin/project-management/labor/[id]/route.js | API | pagination/bounded-query signal; wide selection |
| src/app/api/admin/project-management/local-vendors/route.js | API | review list/detail/aggregate intent |
| src/app/api/admin/project-management/material-adjustments/route.js | API | pagination/bounded-query signal; wide selection; review empty-page count |
| src/app/api/admin/project-management/material-asset-history/route.js | API | review list/detail/aggregate intent; wide selection |
| src/app/api/admin/project-management/material-losses/route.js | API | pagination/bounded-query signal; wide selection; review empty-page count |
| src/app/api/admin/project-management/material-lots/route.js | API | pagination/bounded-query signal; wide selection; review empty-page count |
| src/app/api/admin/project-management/material-movements/route.js | API | pagination/bounded-query signal; wide selection; review empty-page count |
| src/app/api/admin/project-management/material-received/route.js | API | pagination/bounded-query signal; wide selection; review empty-page count |
| src/app/api/admin/project-management/material-supply/route.js | API | pagination/bounded-query signal; wide selection; review empty-page count |
| src/app/api/admin/project-management/material-timeline/route.js | API | review list/detail/aggregate intent; wide selection |
| src/app/api/admin/project-management/material-used/route.js | API | pagination/bounded-query signal; wide selection; review empty-page count |
| src/app/api/admin/project-management/materials/route.js | API | pagination/bounded-query signal; wide selection; review empty-page count |
| src/app/api/admin/project-management/omni-search/route.js | API | pagination/bounded-query signal; wide selection |
| src/app/api/admin/project-management/other-expenses/route.js | API | pagination/bounded-query signal; wide selection; review empty-page count |
| src/app/api/admin/project-management/parties/route.js | API | pagination/bounded-query signal; wide selection; review empty-page count |
| src/app/api/admin/project-management/parties/[id]/route.js | API | pagination/bounded-query signal; wide selection; review empty-page count |
| src/app/api/admin/project-management/payments/route.js | API | pagination/bounded-query signal; wide selection; review empty-page count |
| src/app/api/admin/project-management/project-vendors/route.js | API | pagination/bounded-query signal; wide selection; review empty-page count |
| src/app/api/admin/project-management/projects/route.js | API | pagination/bounded-query signal; wide selection; review empty-page count |
| src/app/api/admin/project-management/projects/[id]/agents/route.js | API | review list/detail/aggregate intent |
| src/app/api/admin/project-management/projects/[id]/route.js | API | pagination/bounded-query signal; wide selection |
| src/app/api/admin/project-management/reports/route.js | API | review list/detail/aggregate intent; wide selection |
| src/app/api/admin/project-management/settings/route.js | API | review list/detail/aggregate intent |
| src/app/api/admin/project-management/staff/attendance/route.js | API | pagination/bounded-query signal; wide selection |
| src/app/api/admin/project-management/staff/payments/route.js | API | pagination/bounded-query signal; wide selection; review empty-page count |
| src/app/api/admin/project-management/staff/route.js | API | pagination/bounded-query signal; wide selection; review empty-page count |
| src/app/api/admin/project-management/stock/route.js | API | pagination/bounded-query signal; wide selection; review empty-page count |
| src/app/api/admin/project-management/supplier-ledger/route.js | API | pagination/bounded-query signal |
| src/app/api/admin/project-management/supplier-payments/route.js | API | pagination/bounded-query signal; wide selection; review empty-page count |
| src/app/api/admin/project-management/suppliers/route.js | API | review list/detail/aggregate intent |
| src/app/api/admin/project-management/vendor-payments/route.js | API | pagination/bounded-query signal; wide selection; review empty-page count |
| src/app/api/admin/project-management/vendors/route.js | API | pagination/bounded-query signal; wide selection; review empty-page count |
| src/app/api/admin/revenue/route.js | API | review list/detail/aggregate intent |
| src/app/api/admin/seo/reviews/route.js | API | review list/detail/aggregate intent |
| src/app/api/admin/seo-pages/reviews/route.js | API | pagination/bounded-query signal |
| src/app/api/admin/seo-staff/route.js | API | review list/detail/aggregate intent |
| src/app/api/admin/seo-staff/[id]/activity/route.js | API | pagination/bounded-query signal |
| src/app/api/admin/shop-commissions/route.js | API | review list/detail/aggregate intent |
| src/app/api/admin/shop-products/dashboard-stats/route.js | API | pagination/bounded-query signal; wide selection |
| src/app/api/admin/shop-products/import/route.js | API | review list/detail/aggregate intent |
| src/app/api/admin/shop-products/route.js | API | pagination/bounded-query signal; wide selection |
| src/app/api/admin/shop-products/stock/route.js | API | review list/detail/aggregate intent; wide selection |
| src/app/api/admin/shop-products/vendors/route.js | API | review list/detail/aggregate intent |
| src/app/api/admin/shop-settings/route.js | API | pagination/bounded-query signal |
| src/app/api/admin/shop-settings/rules/route.js | API | review list/detail/aggregate intent |
| src/app/api/admin/suppliers/route.js | API | pagination/bounded-query signal |
| src/app/api/admin/users/route.js | API | pagination/bounded-query signal; wide selection; review empty-page count |
| src/app/api/admin/users/[id]/route.js | API | pagination/bounded-query signal; wide selection |
| src/app/api/admin/vendors/route.js | API | pagination/bounded-query signal |
| src/app/api/admin/vendors/[id]/workspace/route.js | API | pagination/bounded-query signal |
| src/app/api/agent/activity/route.js | API | pagination/bounded-query signal |
| src/app/api/agent/leads/route.js | API | pagination/bounded-query signal; wide selection |
| src/app/api/agent/profile/route.js | API | review list/detail/aggregate intent |
| src/app/api/agent/projects/route.js | API | review list/detail/aggregate intent |
| src/app/api/agent/schedule/route.js | API | review list/detail/aggregate intent; wide selection |
| src/app/api/agent/tasks/route.js | API | review list/detail/aggregate intent; wide selection |
| src/app/api/agent/team-tasks/route.js | API | review list/detail/aggregate intent; wide selection |
| src/app/api/agents/route.js | API | pagination/bounded-query signal |
| src/app/api/auth/callback/google/route.js | API | review list/detail/aggregate intent |
| src/app/api/auth/google/route.js | API | review list/detail/aggregate intent |
| src/app/api/auth/session/route.js | API | review list/detail/aggregate intent |
| src/app/api/blogs/route.js | API | pagination/bounded-query signal |
| src/app/api/blogs/[slug]/route.js | API | pagination/bounded-query signal; wide selection |
| src/app/api/calculator-categories/route.js | API | pagination/bounded-query signal; wide selection |
| src/app/api/calculator-overrides/route.js | API | review list/detail/aggregate intent |
| src/app/api/calculator-products/route.js | API | pagination/bounded-query signal; wide selection |
| src/app/api/calculator-quote-otp/route.js | API | pagination/bounded-query signal |
| src/app/api/calculator-settings/route.js | API | pagination/bounded-query signal |
| src/app/api/calculator-tier-products/route.js | API | review list/detail/aggregate intent |
| src/app/api/career-enquiries/resume/[...file]/route.js | API | pagination/bounded-query signal |
| src/app/api/career-enquiries/resume-preview/[...file]/route.js | API | pagination/bounded-query signal |
| src/app/api/career-enquiries/route.js | API | pagination/bounded-query signal; wide selection |
| src/app/api/cities/route.js | API | review list/detail/aggregate intent; wide selection |
| src/app/api/contact/route.js | API | pagination/bounded-query signal |
| src/app/api/contractor/dashboard/route.js | API | pagination/bounded-query signal |
| src/app/api/contractor/labour/route.js | API | pagination/bounded-query signal; wide selection |
| src/app/api/contractor/profile/route.js | API | review list/detail/aggregate intent |
| src/app/api/contractor/work-orders/route.js | API | pagination/bounded-query signal; wide selection |
| src/app/api/cron/agent-follow-ups/route.js | API | review list/detail/aggregate intent |
| src/app/api/cron/payu-recheck/route.js | API | pagination/bounded-query signal |
| src/app/api/faqs/route.js | API | review list/detail/aggregate intent; wide selection |
| src/app/api/franchise/agents/route.js | API | review list/detail/aggregate intent |
| src/app/api/franchise/content/route.js | API | review list/detail/aggregate intent |
| src/app/api/franchise/lead-management/route.js | API | review list/detail/aggregate intent; wide selection |
| src/app/api/franchise/operations/route.js | API | review list/detail/aggregate intent; wide selection |
| src/app/api/franchise/profile/route.js | API | review list/detail/aggregate intent |
| src/app/api/franchise/projects/route.js | API | review list/detail/aggregate intent; wide selection |
| src/app/api/franchise/staff/route.js | API | review list/detail/aggregate intent |
| src/app/api/franchises/route.js | API | pagination/bounded-query signal; wide selection |
| src/app/api/free-slots/route.js | API | pagination/bounded-query signal |
| src/app/api/free-time-slots/route.js | API | review list/detail/aggregate intent |
| src/app/api/health/route.js | API | review list/detail/aggregate intent |
| src/app/api/hero-banners/route.js | API | review list/detail/aggregate intent; wide selection |
| src/app/api/jobs/route.js | API | pagination/bounded-query signal; wide selection |
| src/app/api/location/reverse-geocode/route.js | API | review list/detail/aggregate intent |
| src/app/api/material-enquiries/route.js | API | pagination/bounded-query signal; wide selection |
| src/app/api/material-orders/route.js | API | review list/detail/aggregate intent; wide selection |
| src/app/api/mobile/me/route.js | API | review list/detail/aggregate intent |
| src/app/api/office-locations/route.js | API | review list/detail/aggregate intent |
| src/app/api/orders/[id]/invoice/pdf/route.js | API | review list/detail/aggregate intent |
| src/app/api/orders/[id]/invoice/route.js | API | review list/detail/aggregate intent |
| src/app/api/paid-slots/route.js | API | pagination/bounded-query signal |
| src/app/api/payu/webhook/route.js | API | review list/detail/aggregate intent |
| src/app/api/pincode-check/route.js | API | pagination/bounded-query signal |
| src/app/api/primary-service-enquiries/route.js | API | pagination/bounded-query signal |
| src/app/api/primary-services/route.js | API | review list/detail/aggregate intent; wide selection |
| src/app/api/primary-services/[slug]/route.js | API | review list/detail/aggregate intent; wide selection |
| src/app/api/professional-enquiries/route.js | API | pagination/bounded-query signal |
| src/app/api/professional-services/route.js | API | pagination/bounded-query signal; wide selection |
| src/app/api/projects/route.js | API | review list/detail/aggregate intent; wide selection |
| src/app/api/projects/[id]/route.js | API | pagination/bounded-query signal; wide selection |
| src/app/api/properties/route.js | API | pagination/bounded-query signal; wide selection |
| src/app/api/property-bookings/route.js | API | pagination/bounded-query signal; wide selection |
| src/app/api/property-enquiries/route.js | API | pagination/bounded-query signal; wide selection |
| src/app/api/quick-services/route.js | API | pagination/bounded-query signal; wide selection |
| src/app/api/quick-services/[id]/cities/route.js | API | review list/detail/aggregate intent |
| src/app/api/reviews/route.js | API | pagination/bounded-query signal; wide selection |
| src/app/api/seo/audit/route.js | API | pagination/bounded-query signal |
| src/app/api/seo/auth/session/route.js | API | review list/detail/aggregate intent |
| src/app/api/seo/blogs/route.js | API | pagination/bounded-query signal |
| src/app/api/seo/blogs/[id]/route.js | API | pagination/bounded-query signal; wide selection |
| src/app/api/seo/entities/route.js | API | pagination/bounded-query signal; wide selection |
| src/app/api/seo/exports/route.js | API | pagination/bounded-query signal; wide selection |
| src/app/api/seo/imports/template/route.js | API | review list/detail/aggregate intent |
| src/app/api/seo/imports/[id]/route.js | API | review list/detail/aggregate intent; wide selection |
| src/app/api/seo/keywords/route.js | API | pagination/bounded-query signal |
| src/app/api/seo/overview/route.js | API | pagination/bounded-query signal |
| src/app/api/seo/pages/route.js | API | pagination/bounded-query signal |
| src/app/api/seo/pages/template/route.js | API | review list/detail/aggregate intent |
| src/app/api/seo/pages/[id]/route.js | API | review list/detail/aggregate intent |
| src/app/api/seo/records/route.js | API | pagination/bounded-query signal; wide selection |
| src/app/api/seo/redirects/route.js | API | review list/detail/aggregate intent |
| src/app/api/seo/sitemap/route.js | API | review list/detail/aggregate intent |
| src/app/api/service-cities/route.js | API | review list/detail/aggregate intent |
| src/app/api/shipping-settings/route.js | API | review list/detail/aggregate intent |
| src/app/api/shop-categories/route.js | API | pagination/bounded-query signal; wide selection |
| src/app/api/shop-commissions/resolve/route.js | API | review list/detail/aggregate intent |
| src/app/api/shop-coupons/route.js | API | review list/detail/aggregate intent; wide selection |
| src/app/api/shop-material-options/route.js | API | pagination/bounded-query signal |
| src/app/api/shop-offers/route.js | API | review list/detail/aggregate intent; wide selection |
| src/app/api/shop-products/[id]/variants/route.js | API | review list/detail/aggregate intent |
| src/app/api/shop-promotions/route.js | API | review list/detail/aggregate intent; wide selection |
| src/app/api/shop-storefront/route.js | API | review list/detail/aggregate intent |
| src/app/api/shop-units/route.js | API | review list/detail/aggregate intent |
| src/app/api/supplier/categories/route.js | API | review list/detail/aggregate intent |
| src/app/api/supplier/earnings/route.js | API | review list/detail/aggregate intent |
| src/app/api/supplier/enquiries/route.js | API | review list/detail/aggregate intent; wide selection |
| src/app/api/supplier/history/route.js | API | pagination/bounded-query signal |
| src/app/api/supplier/materials/route.js | API | review list/detail/aggregate intent |
| src/app/api/supplier/packages/route.js | API | review list/detail/aggregate intent |
| src/app/api/supplier/shop-commissions/route.js | API | review list/detail/aggregate intent |
| src/app/api/supplier/shop-products/import/route.js | API | review list/detail/aggregate intent |
| src/app/api/supplier/shop-products/route.js | API | review list/detail/aggregate intent |
| src/app/api/user/addresses/route.js | API | pagination/bounded-query signal |
| src/app/api/user/bookings/route.js | API | review list/detail/aggregate intent |
| src/app/api/user/notifications/route.js | API | pagination/bounded-query signal |
| src/app/api/user/primary-services/route.js | API | review list/detail/aggregate intent |
| src/app/api/user/profile/route.js | API | review list/detail/aggregate intent |
| src/app/api/vendor/bookings/route.js | API | review list/detail/aggregate intent |
| src/app/api/vendor/earnings/route.js | API | pagination/bounded-query signal |
| src/app/api/vendor/image/[id]/route.js | API | review list/detail/aggregate intent |
| src/app/api/vendor/leads/route.js | API | pagination/bounded-query signal |
| src/app/api/vendor/notifications/route.js | API | review list/detail/aggregate intent |
| src/app/api/vendor/packages/route.js | API | review list/detail/aggregate intent |
| src/app/api/vendor/profile/route.js | API | review list/detail/aggregate intent |
| src/app/api/vendor/reviews/route.js | API | review list/detail/aggregate intent |
| src/app/api/vendor/shop-commissions/route.js | API | review list/detail/aggregate intent |
| src/app/api/vendor/shop-products/import/route.js | API | pagination/bounded-query signal |
| src/app/api/vendor/shop-products/route.js | API | pagination/bounded-query signal; wide selection |
| src/app/api/vendor-ratings/route.js | API | review list/detail/aggregate intent; wide selection |
| src/app/api/wallet/route.js | API | review list/detail/aggregate intent |
| src/app/api/wallet/transactions/route.js | API | pagination/bounded-query signal; wide selection |
| src/app/api/webhooks/msg91/otp-delivery/route.js | API | review list/detail/aggregate intent |
| src/app/auth/success/page.jsx | Client | review cancellation |
| src/app/blog/BlogListing.jsx | Client | review client filter; review slice (may be string/static); review cancellation |
| src/app/buildings/page.jsx | Client | review client filter; review slice (may be string/static); review cancellation |
| src/app/careers/page.jsx | Client | review client filter; review cancellation |
| src/app/careers/[id]/page.jsx | Client | review client filter; review slice (may be string/static); review cancellation |
| src/app/components/agents/AgentTasksManager.jsx | Client | review client filter; review slice (may be string/static); review cancellation |
| src/app/components/agents/AgentTeamTasksView.jsx | Client | review client filter; review cancellation |
| src/app/components/agents/FranchiseOperationsManager.jsx | Client | review client filter; review cancellation |
| src/app/components/agents/FranchiseStaffManager.jsx | Client | review slice (may be string/static); review cancellation |
| src/app/components/agents/FreeTimeSlotsManager.jsx | Client | review client filter; review client sort; review slice (may be string/static); review cancellation |
| src/app/components/agents/JobApplicationsPanel.jsx | Client | review client filter; review cancellation |
| src/app/components/agents/JobsManager.jsx | Client | review client filter; review cancellation |
| src/app/components/agents/PaidTimeSlotsManager.jsx | Client | review client sort; review cancellation |
| src/app/components/auth/CustomerMobileOtpAuth.jsx | Client | review slice (may be string/static); review cancellation |
| src/app/components/auth/ForgotPasswordForm.jsx | Client | review slice (may be string/static); review cancellation |
| src/app/components/auth/MobileOtpVerification.jsx | Client | review slice (may be string/static); review cancellation |
| src/app/components/auth/PartnerMobileOtpAuth.jsx | Client | review slice (may be string/static); review cancellation |
| src/app/components/auth/ResetPasswordForm.jsx | Client | review cancellation |
| src/app/components/buy-sale/EnquiryForm.jsx | Client | review slice (may be string/static); review cancellation |
| src/app/components/content/BlogsManager.jsx | Client | review client filter; review cancellation |
| src/app/components/content/CalculatorManager.jsx | Client | review client filter; review cancellation |
| src/app/components/content/CitiesManager.jsx | Client | review client filter; review cancellation |
| src/app/components/content/ConstructionCalculator.jsx | Client | review client filter; review client sort; review slice (may be string/static); review cancellation |
| src/app/components/content/FaqsManager.jsx | Client | review client filter; review cancellation |
| src/app/components/content/HeroBannersManager.jsx | Client | review client filter; review client sort; review cancellation |
| src/app/components/content/OfficeLocationsManager.jsx | Client | review client filter; review client sort; review slice (may be string/static); review cancellation |
| src/app/components/content/PrimaryServicesManager.jsx | Client | review client filter; review client sort |
| src/app/components/content/ProfessionalServicesManager.jsx | Client | review client filter; review slice (may be string/static); review cancellation |
| src/app/components/content/QuickServicesManager.jsx | Client | review client filter; review cancellation |
| src/app/components/content/ReviewModal.jsx | Client | review cancellation |
| src/app/components/content/ReviewsManager.jsx | Client | review client filter; review cancellation |
| src/app/components/home/ChatbotWidget.jsx | Client | review cancellation |
| src/app/components/home/FeaturedProjects.jsx | Client | review slice (may be string/static); review cancellation |
| src/app/components/home/Hero.jsx | Client | review client filter |
| src/app/components/home/HomeFeaturedProducts.jsx | Client | review client filter; review slice (may be string/static) |
| src/app/components/home/HomeShopCategories.jsx | Client | review client filter |
| src/app/components/home/LandingEnquiry.jsx | Client | review cancellation |
| src/app/components/home/MaterialsEnquiry.jsx | Client | review client filter; review cancellation |
| src/app/components/home/QuickServices.jsx | Client | review slice (may be string/static) |
| src/app/components/home/QuickServicesPricing.jsx | Client | review cancellation |
| src/app/components/home/Services.jsx | Client | review slice (may be string/static); review cancellation |
| src/app/components/home/ShopCTA.jsx | Client | review slice (may be string/static); review cancellation |
| src/app/components/layout/Navbar.jsx | Client | review cancellation |
| src/app/components/leads/LeadConsultationModal.jsx | Client | review cancellation |
| src/app/components/leads/LeadDetailView.jsx | Client | review client filter; review cancellation |
| src/app/components/leads/LeadManagementAdmin.jsx | Client | review client filter; review client sort; review slice (may be string/static); review cancellation |
| src/app/components/leads/ProfessionalEnquiriesManager.jsx | Client | review client filter; review cancellation |
| src/app/components/PartyProjectManagement.jsx | Client | review client filter; review client sort; review slice (may be string/static); review cancellation |
| src/app/components/projects/OperationalProjectsManager.jsx | Client | review client filter; review slice (may be string/static); review cancellation |
| src/app/components/projects/OperationalProjectViewModal.jsx | Client | review cancellation |
| src/app/components/projects/PmAuditLog.jsx | Client | review client filter; review cancellation |
| src/app/components/projects/PmBenchmarks.jsx | Client | review cancellation |
| src/app/components/projects/PmDashboard.jsx | Client | review client sort; review slice (may be string/static); review cancellation |
| src/app/components/projects/ProjectsManager.jsx | Client | review client filter; review cancellation |
| src/app/components/properties/BookingsManager.jsx | Client | review client filter; review slice (may be string/static); review cancellation |
| src/app/components/properties/PropertiesManager.jsx | Client | review client filter; review cancellation |
| src/app/components/properties/PropertyBookingsManager.jsx | Client | review slice (may be string/static); review cancellation |
| src/app/components/properties/PropertyEditor.jsx | Client | review client filter; review slice (may be string/static); review cancellation |
| src/app/components/properties/PropertyEnquiriesManager.jsx | Client | review client filter; review slice (may be string/static); review cancellation |
| src/app/components/seo/SeoStaffAdmin.jsx | Client | review client filter; review slice (may be string/static); review cancellation |
| src/app/components/shared/GlobalSearch.jsx | Client | review client filter; review client sort; review slice (may be string/static) |
| src/app/components/shop/CashbackManager.jsx | Client | review client filter; review slice (may be string/static); review cancellation |
| src/app/components/shop/MaterialOrdersPanel.jsx | Client | review client filter; review cancellation |
| src/app/components/shop/OrdersHistoryManager.jsx | Client | review client filter; review client sort; review slice (may be string/static); review cancellation |
| src/app/components/shop/ProductApprovalsAdmin.jsx | Client | review client filter; review slice (may be string/static); review cancellation |
| src/app/components/shop/RevenueManager.jsx | Client | review client filter; review cancellation |
| src/app/components/shop/ShippingSettingsManager.jsx | Client | review client filter; review slice (may be string/static); review cancellation |
| src/app/components/shop/ShopCategoriesManager.jsx | Client | review client filter; review slice (may be string/static); review cancellation |
| src/app/components/shop/ShopCommissionSettingsManager.jsx | Client | review client filter; review cancellation |
| src/app/components/shop/ShopCouponsManager.jsx | Client | review client filter; review slice (may be string/static); review cancellation |
| src/app/components/shop/ShopNowManager.jsx | Client | review client filter; review slice (may be string/static); review cancellation |
| src/app/components/shop/SupplierHubAdmin.jsx | Client | review client filter; review client sort; review slice (may be string/static); review cancellation |
| src/app/components/shop/SupplierManagementAdmin.jsx | Client | review client filter; review cancellation |
| src/app/components/shop/VendorCommissionSummary.jsx | Client | review cancellation |
| src/app/components/shop/VendorManagementAdmin.jsx | Client | review client filter; review slice (may be string/static); review cancellation |
| src/app/components/users/UserManagementAdmin.jsx | Client | review client filter; review slice (may be string/static); review cancellation |
| src/app/contact/ContactClient.jsx | Client | review slice (may be string/static); review cancellation |
| src/app/contractor/dashboard/page.jsx | Client | review client filter; review slice (may be string/static); review cancellation |
| src/app/contractor/login/page.jsx | Client | review cancellation |
| src/app/contractor/page.jsx | Client | review slice (may be string/static); review cancellation |
| src/app/contractor/signup/page.jsx | Client | review slice (may be string/static); review cancellation |
| src/app/dashboard/agents/page.jsx | Client | review client filter; review slice (may be string/static); review cancellation |
| src/app/dashboard/ChangePasswordDialog.jsx | Client | review cancellation |
| src/app/dashboard/DashboardNotifications.jsx | Client | review client filter; review slice (may be string/static); review cancellation |
| src/app/dashboard/franchises/FranchiseContentManager.jsx | Client | review client filter; review cancellation |
| src/app/dashboard/franchises/FranchiseModelsManager.jsx | Client | review client filter; review slice (may be string/static); review cancellation |
| src/app/dashboard/franchises/page.jsx | Client | review client filter; review cancellation |
| src/app/dashboard/layout.jsx | Client | review client filter; review cancellation |
| src/app/dashboard/page.jsx | Client | review client filter; review slice (may be string/static); review cancellation |
| src/app/dashboard/PrivateRegistrationCoupons.jsx | Client | review slice (may be string/static); review cancellation |
| src/app/dashboard/projects/[id]/page.jsx | Client | review client filter; review client sort; review slice (may be string/static); review cancellation |
| src/app/faqs/page.jsx | Client | review client filter; review slice (may be string/static); review cancellation |
| src/app/FeaturedProjects/page.jsx | Client | review slice (may be string/static); review cancellation |
| src/app/FeaturedProjects/ProjectGallery/page.jsx | Client | review client filter; review cancellation |
| src/app/franchise/dashboard/page.jsx | Client | review client filter; review slice (may be string/static); review cancellation |
| src/app/franchise/FranchiseClient.jsx | Client | review slice (may be string/static) |
| src/app/franchise/login/page.jsx | Client | review cancellation |
| src/app/industrial/page.jsx | Client | review client filter; review slice (may be string/static); review cancellation |
| src/app/material-suppliers/page.jsx | Client | review slice (may be string/static); review cancellation |
| src/app/projects/[id]/page.jsx | Client | review slice (may be string/static); review cancellation |
| src/app/property/buy/PropertyBuyClient.jsx | Client | review client filter; review cancellation |
| src/app/property/details/[id]/page.jsx | Client | review cancellation |
| src/app/property/listings-status/page.jsx | Client | review cancellation |
| src/app/property/rent/PropertyRentClient.jsx | Client | review client filter; review slice (may be string/static); review cancellation |
| src/app/property/rent-browse/page.jsx | Client | review client filter; review cancellation |
| src/app/property/sell/PropertySellClient.jsx | Client | review client filter; review slice (may be string/static); review cancellation |
| src/app/quick/QuickServicesClient.jsx | Client | review client filter; review slice (may be string/static); review cancellation |
| src/app/quick/[slug]/page.jsx | Client | review client filter; review slice (may be string/static); review cancellation |
| src/app/renting/page.jsx | Client | review client filter; review slice (may be string/static); review cancellation |
| src/app/seo/audit/page.jsx | Client | review cancellation |
| src/app/seo/blogs/page.jsx | Client | review client filter; review cancellation |
| src/app/seo/components/BlogEditor.jsx | Client | review client filter; review slice (may be string/static); review cancellation |
| src/app/seo/components/ImportPreview.jsx | Client | review client filter; review slice (may be string/static); review cancellation |
| src/app/seo/components/ImportSeoPageModal.jsx | Client | review client filter; review cancellation |
| src/app/seo/components/RichMediaDialog.jsx | Client | review cancellation |
| src/app/seo/components/SeoPageWizard.jsx | Client | review client filter; review slice (may be string/static); review cancellation |
| src/app/seo/dashboard/page.jsx | Client | review client filter; review slice (may be string/static); review cancellation |
| src/app/seo/layout.jsx | Client | review client filter; review cancellation |
| src/app/seo/login/page.jsx | Client | review cancellation |
| src/app/seo/pages/page.jsx | Client | review client filter; review client sort; review slice (may be string/static) |
| src/app/seo/profile/page.jsx | Client | review cancellation |
| src/app/seo/redirects/page.jsx | Client | review cancellation |
| src/app/seo/sitemap/page.jsx | Client | review cancellation |
| src/app/Services/all/ServicesClient.jsx | Client | review cancellation |
| src/app/Services/all/[slug]/page.jsx | Client | review client filter; review slice (may be string/static); review cancellation |
| src/app/Services/professionals/page.jsx | Client | review client filter; review slice (may be string/static); review cancellation |
| src/app/Services/professionals/[id]/page.jsx | Client | review client filter; review cancellation |
| src/app/ShopNow/arrivals/page.jsx | Client | review client filter |
| src/app/ShopNow/CartView.jsx | Client | review client filter; review client sort; review cancellation |
| src/app/ShopNow/CheckoutView.jsx | Client | review client filter; review client sort; review slice (may be string/static); review cancellation |
| src/app/ShopNow/deals/page.jsx | Client | review client filter |
| src/app/ShopNow/featured/page.jsx | Client | review client filter |
| src/app/ShopNow/MobileStorefront.jsx | Client | review client filter; review slice (may be string/static); review cancellation |
| src/app/ShopNow/page.jsx | Client | review client filter; review client sort; review slice (may be string/static) |
| src/app/ShopNow/Storefront.jsx | Client | review client filter; review client sort; review slice (may be string/static) |
| src/app/ShopNow/[id]/page.jsx | Client | review client filter; review slice (may be string/static); review cancellation |
| src/app/supplier/dashboard/page.jsx | Client | review client filter; review slice (may be string/static); review cancellation |
| src/app/supplier/login/page.jsx | Client | review cancellation |
| src/app/supplier/signup/page.jsx | Client | review client filter; review slice (may be string/static); review cancellation |
| src/app/userdashboard/page.jsx | Client | review client filter; review slice (may be string/static); review cancellation |
| src/app/vendor/dashboard/page.jsx | Client | review client filter; review slice (may be string/static); review cancellation |
| src/app/vendor/login/page.jsx | Client | review cancellation |
| src/app/vendor/signup/page.jsx | Client | review client filter; review slice (may be string/static); review cancellation |
| src/app/wallet/page.jsx | Client | review cancellation |
| src/hooks/useCities.js | Client | review cancellation |
| src/hooks/useServiceCities.js | Client | review cancellation |
| src/hooks/useShopCatalogue.js | Client | review client filter |
| src/hooks/useShopLocation.js | Client | review cancellation |
