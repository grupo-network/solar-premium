# Aplicação e implementações

<!-- specsfy:documentator:start -->
## Superfícies

Categorias: Serviços, Rotas e APIs, Páginas, Componentes, Testes e Outras fontes.

Relação: relaciona cada arquivo observado à sua superfície.

| Categoria | Arquivo | Símbolos |
| --- | --- | --- |
| Outras fontes | app/Actions/Fortify/CreateNewUser.php | CreateNewUser, __construct, create |
| Outras fontes | app/Actions/Fortify/ResetUserPassword.php | ResetUserPassword, reset |
| Outras fontes | app/Actions/Teams/CreateTeam.php | CreateTeam, handle |
| Outras fontes | app/Concerns/GeneratesUniqueTeamSlugs.php | generateUniqueTeamSlug |
| Outras fontes | app/Concerns/HasTeams.php | teams, ownedTeams, teamMemberships, currentTeam, personalTeam, switchTeam, belongsToTeam, isCurrentTeam |
| Outras fontes | app/Concerns/PasswordValidationRules.php | passwordRules, currentPasswordRules |
| Outras fontes | app/Concerns/ProfileValidationRules.php | profileRules, nameRules, emailRules |
| Outras fontes | app/Console/Commands/ImportInventoryManifestCommand.php | ImportInventoryManifestCommand, __construct, handle, extractImageBytes, downloadFromDrive, uploadToR2 |
| Outras fontes | app/Data/TeamPermissions.php | TeamPermissions, __construct |
| Outras fontes | app/Data/UserTeam.php | UserTeam, __construct |
| Outras fontes | app/Enums/TeamPermission.php | TeamPermission |
| Outras fontes | app/Enums/TeamRole.php | TeamRole, label, permissions, hasPermission, level, isAtLeast, assignable |
| Outras fontes | app/Http/Controllers/Admin/UserManagementController.php | UserManagementController, index, store, update, destroy, normalizeSearchText |
| Outras fontes | app/Http/Controllers/Controller.php | Controller |
| Outras fontes | app/Http/Controllers/DashboardController.php | DashboardController, __invoke |
| Outras fontes | app/Http/Controllers/Settings/ProfileController.php | ProfileController, edit, update, destroy |
| Outras fontes | app/Http/Controllers/Settings/SecurityController.php | SecurityController, edit, update |
| Outras fontes | app/Http/Controllers/Teams/TeamController.php | TeamController, index, store, edit, update, switch, leave, destroy |
| Outras fontes | app/Http/Controllers/Teams/TeamInvitationController.php | TeamInvitationController, store, destroy, accept, decline |
| Outras fontes | app/Http/Controllers/Teams/TeamMemberController.php | TeamMemberController, update, destroy |
| Outras fontes | app/Http/Middleware/EnsureTeamMembership.php | EnsureTeamMembership, handle, ensureTeamMemberHasRequiredRole, team |
| Outras fontes | app/Http/Middleware/EnsureUserRole.php | EnsureUserRole, handle |
| Outras fontes | app/Http/Middleware/HandleAppearance.php | HandleAppearance, handle |
| Outras fontes | app/Http/Middleware/HandleInertiaRequests.php | HandleInertiaRequests, version, share |
| Outras fontes | app/Http/Middleware/SetTeamUrlDefaults.php | SetTeamUrlDefaults, handle |
| Outras fontes | app/Http/Requests/Settings/PasswordUpdateRequest.php | PasswordUpdateRequest, rules |
| Outras fontes | app/Http/Requests/Settings/ProfileDeleteRequest.php | ProfileDeleteRequest, rules |
| Outras fontes | app/Http/Requests/Settings/ProfileUpdateRequest.php | ProfileUpdateRequest, rules |
| Outras fontes | app/Http/Requests/Settings/TwoFactorAuthenticationRequest.php | TwoFactorAuthenticationRequest, rules |
| Outras fontes | app/Http/Requests/Teams/CreateTeamInvitationRequest.php | CreateTeamInvitationRequest, rules |
| Outras fontes | app/Http/Requests/Teams/DeleteTeamRequest.php | DeleteTeamRequest, authorize, rules, after, team |
| Outras fontes | app/Http/Requests/Teams/RespondToTeamInvitationRequest.php | RespondToTeamInvitationRequest, rules, validationData |
| Outras fontes | app/Http/Requests/Teams/SaveTeamRequest.php | SaveTeamRequest, rules |
| Outras fontes | app/Http/Requests/Teams/UpdateTeamMemberRequest.php | UpdateTeamMemberRequest, rules |
| Outras fontes | app/Http/Responses/Concerns/RedirectsToCurrentTeam.php | redirectPathForCurrentTeam, currentTeam |
| Outras fontes | app/Http/Responses/LoginResponse.php | LoginResponse, toResponse |
| Outras fontes | app/Http/Responses/PasskeyLoginResponse.php | PasskeyLoginResponse, toResponse |
| Outras fontes | app/Http/Responses/RegisterResponse.php | RegisterResponse, toResponse |
| Outras fontes | app/Http/Responses/TwoFactorLoginResponse.php | TwoFactorLoginResponse, toResponse |
| Outras fontes | app/Http/Responses/VerifyEmailResponse.php | VerifyEmailResponse, toResponse |
| Outras fontes | app/Models/Membership.php | Membership, team, user, casts |
| Outras fontes | app/Models/Team.php | Team, boot, owner, members, memberships, invitations, casts, getRouteKeyName |
| Outras fontes | app/Models/TeamInvitation.php | TeamInvitation, boot, team, inviter, isAccepted, isPending, isExpired, casts |
| Outras fontes | app/Models/User.php | User, casts, effectiveRoles, effectiveModules, isSuperAdmin, hasRole, canAccessModule |
| Outras fontes | app/Modules/Construction/Controllers/RdoController.php | RdoController, __construct, page, index, presignPhoto, submit, updateMilestone, downloadPhoto |
| Outras fontes | app/Modules/Construction/Models/ConstructionMilestone.php | ConstructionMilestone, project |
| Outras fontes | app/Modules/Construction/Models/DailyWorkReport.php | DailyWorkReport, project, submitter, reviewer, photoRecords |
| Outras fontes | app/Modules/Construction/Models/RdoPhoto.php | RdoPhoto, dailyWorkReport |
| Serviços | app/Modules/Construction/Services/MilestoneProgressService.php | MilestoneProgressService, calculateTotalProgress, validateMilestoneWeights, updateMilestoneProgress |
| Serviços | app/Modules/Construction/Services/RdoAsyncSubmissionService.php | RdoAsyncSubmissionService, submitReport, createLocalDraft |
| Serviços | app/Modules/Construction/Services/RdoDraft.php | RdoDraft, __construct, isPendingSync, getAttributes |
| Serviços | app/Modules/Construction/Services/RdoReviewResult.php | RdoReviewResult, __construct, isApproved, hasNotificationDispatched |
| Serviços | app/Modules/Construction/Services/RdoReviewService.php | RdoReviewService, approve, requestAdjustment |
| Outras fontes | app/Modules/Crm/Contracts/GeneratedProposalDocument.php | GeneratedProposalDocument, __construct, getContent, getFilename, getStoragePath |
| Outras fontes | app/Modules/Crm/Controllers/CrmController.php | CrmController, OPPORTUNITY_RELATIONS, __construct, page, index, store, update, updateStage |
| Outras fontes | app/Modules/Crm/Models/CommercialProposal.php | CommercialProposal, opportunity, lead |
| Outras fontes | app/Modules/Crm/Models/ConsumerUnit.php | ConsumerUnit, lead, opportunity |
| Outras fontes | app/Modules/Crm/Models/Lead.php | Lead, commercialUser, opportunities, consumerUnits |
| Outras fontes | app/Modules/Crm/Models/Opportunity.php | Opportunity, STAGES, LEAD_SOURCES, lead, salesRep, proposals, attachments, activities |
| Outras fontes | app/Modules/Crm/Models/OpportunityActivity.php | OpportunityActivity, opportunity, user |
| Outras fontes | app/Modules/Crm/Models/OpportunityAttachment.php | OpportunityAttachment, opportunity, uploader |
| Outras fontes | app/Modules/Crm/Requests/SaveProposalRequest.php | SaveProposalRequest, authorize, rules |
| Serviços | app/Modules/Crm/Services/ProposalSelectionService.php | ProposalSelectionService, selectWinningProposal, validateContractSignature, extractProjectScope |
| Serviços | app/Modules/Crm/Services/ProposalService.php | ProposalService, __construct, generatePdf |
| Serviços | app/Modules/Crm/Services/ProposalValidationResult.php | ProposalValidationResult, __construct, isValid, getErrors |
| Serviços | app/Modules/Crm/Services/ProposalValidationService.php | ProposalValidationService, validate, assertCanTransitionToContractSigned |
| Serviços | app/Modules/Crm/Services/SolarCalculator.php | SolarCalculator, calculateSizing |
| Outras fontes | app/Modules/Engineering/Controllers/EngineeringController.php | EngineeringController, __construct, index, publishRevision, flagRequirement |
| Outras fontes | app/Modules/Engineering/Models/HomologationProcess.php | HomologationProcess, STAGES, project |
| Outras fontes | app/Modules/Engineering/Models/TechnicalDocument.php | TechnicalDocument, project, revisions, currentRevision |
| Outras fontes | app/Modules/Engineering/Models/TechnicalRevision.php | TechnicalRevision, document, uploader |
| Serviços | app/Modules/Engineering/Services/HomologationRequirementService.php | HomologationRequirementService, flagRequirement, resolveRequirement |
| Serviços | app/Modules/Engineering/Services/RevisionVersioningService.php | RevisionVersioningService, publishNewRevision, getDownloadUrl |
| Serviços | app/Modules/Engineering/Services/TechnicalDocumentUploadValidator.php | TechnicalDocumentUploadValidator, MAX_SIZE_BYTES, ALLOWED_EXTENSIONS, ALLOWED_MIME_TYPES, validate |
| Serviços | app/Modules/Engineering/Services/TechnicalDocumentValidationResult.php | TechnicalDocumentValidationResult, __construct, isValid, getErrors |
| Outras fontes | app/Modules/Inventory/Controllers/InventoryItemController.php | InventoryItemController, __construct, page, index, thumbnail, store, update, import |
| Outras fontes | app/Modules/Inventory/Controllers/InventoryMovementController.php | InventoryMovementController, __construct, index, store |
| Outras fontes | app/Modules/Inventory/Models/InventoryItem.php | InventoryItem, thumbnailUrl, hasCriticalStock, movements |
| Outras fontes | app/Modules/Inventory/Models/InventoryMovement.php | InventoryMovement, item, user, project |
| Serviços | app/Modules/Inventory/Services/InventoryImageService.php | InventoryImageService, __construct, storeFromUploadedFile, storeFromUrl, processToSquareWebp, deleteThumbnail, assertSafeImageUrl, applyJpegExifOrientation |
| Serviços | app/Modules/Inventory/Services/InventoryStockService.php | InventoryStockService, createItem, importBatch, applyStockEntry, applyStockExit |
| Outras fontes | app/Modules/Maintenance/Controllers/MaintenanceController.php | MaintenanceController, index, contracts, storeContract, visits, storeVisit, updateVisitStatus, tickets |
| Outras fontes | app/Modules/Maintenance/Models/MaintenanceContract.php | MaintenanceContract, team, project, visits, isRenewalNear |
| Outras fontes | app/Modules/Maintenance/Models/MaintenanceVisit.php | MaintenanceVisit, team, project, contract, report |
| Outras fontes | app/Modules/Maintenance/Models/SupportTicket.php | SupportTicket, team, project, reports, isSlaBreached, calculateSlaDueAt |
| Outras fontes | app/Modules/Maintenance/Models/TechnicalVisitReport.php | TechnicalVisitReport, team, project, visit, ticket |
| Outras fontes | app/Modules/Projects/Controllers/ProjectController.php | ProjectController, PROJECT_RELATIONS, __construct, page, getSettings, updateSettings, index, store |
| Outras fontes | app/Modules/Projects/Models/Project.php | Project, MACRO_STATUSES, responsibleEngineer, approvedProposal, consumerUnit, opportunity, assignedEngineers, auditLogs |
| Outras fontes | app/Modules/Projects/Models/ProjectActivity.php | ProjectActivity, project, user |
| Outras fontes | app/Modules/Projects/Models/ProjectAttachment.php | ProjectAttachment, project, uploader |
| Outras fontes | app/Modules/Projects/Models/ProjectAuditLog.php | ProjectAuditLog, project, user |
| Outras fontes | app/Modules/Projects/Models/ProjectModuleSetting.php | ProjectModuleSetting, ALLOWED_COLORS, updatedBy, defaults, current, allowedStatuses, buildInitialChecklist, toFrontendArray |
| Outras fontes | app/Modules/Projects/Policies/ProjectSecurityScope.php | ProjectSecurityScope, filterForUser, canAccess, hasUnrestrictedAccess |
| Serviços | app/Modules/Projects/Services/ConversionExecutionResult.php | ConversionExecutionResult, __construct, isCommitted, getGeneratedProjectId |
| Serviços | app/Modules/Projects/Services/ProjectConversionService.php | ProjectConversionService, convertOpportunityToProject, executeAtomicConversion |
| Serviços | app/Modules/Projects/Services/ProjectStatusTransitionService.php | ProjectStatusTransitionService, transitionStatus |
| Outras fontes | app/Modules/Tooling/Contracts/GeneratedResponsibilityTermDocument.php | GeneratedResponsibilityTermDocument, __construct, getContent, getFilename, getStoragePath |
| Outras fontes | app/Modules/Tooling/Controllers/ResponsibilityTermController.php | ResponsibilityTermController, __construct, index, store, downloadPdf, returnItem |
| Outras fontes | app/Modules/Tooling/Controllers/ToolController.php | ToolController, __construct, page, index, serializeTool, store, update |
| Outras fontes | app/Modules/Tooling/Models/ResponsibilityTerm.php | ResponsibilityTerm, issuer, requester, project, items, tools |
| Outras fontes | app/Modules/Tooling/Models/ResponsibilityTermItem.php | ResponsibilityTermItem, term, tool |
| Outras fontes | app/Modules/Tooling/Models/Tool.php | Tool, currentHolder, currentTerm, termItems, isAvailable, isInField, isMaintenance |
| Serviços | app/Modules/Tooling/Services/ResponsibilityTermPdfGenerator.php | ResponsibilityTermPdfGenerator, generate, assemblePdfDocument, text, filledRect, strokedRect, line, truncate |
| Serviços | app/Modules/Tooling/Services/ToolingService.php | ToolingService, createTool, issueTerm, returnTermItem, listTerms |
| Outras fontes | app/Notifications/Teams/TeamInvitation.php | TeamInvitation, __construct, via, toMail, toArray |
| Outras fontes | app/Policies/TeamPolicy.php | TeamPolicy, viewAny, view, create, update, leave, addMember, updateMember |
| Outras fontes | app/Providers/AppServiceProvider.php | AppServiceProvider, register, boot, configureDefaults |
| Outras fontes | app/Providers/FortifyServiceProvider.php | FortifyServiceProvider, register, boot, configureActions, configureViews, configureRateLimiting, teamInvitation |
| Outras fontes | app/Providers/TelescopeServiceProvider.php | TelescopeServiceProvider, register, hideSensitiveRequestDetails, gate |
| Outras fontes | app/Rules/TeamName.php | TeamName, validate, reservedNames, routesPrefixes |
| Outras fontes | app/Rules/UniqueTeamInvitation.php | UniqueTeamInvitation, __construct, validate |
| Outras fontes | app/Rules/ValidTeamInvitation.php | ValidTeamInvitation, __construct, validate |
| Outras fontes | app/Support/AccessControl.php | AccessControl, ROLES, MODULES, roleKeys, moduleKeys, roleOptions, moduleOptions, defaultModulesForRoles |
| Outras fontes | app/Support/CloudflareR2StorageService.php | CloudflareR2StorageService, isR2Configured, isR2Faked, resolveDisk, generateObjectPath, createPresignedUpload, exists, storeUploadedFile |
| Outras fontes | app/Support/RichTextSanitizer.php | RichTextSanitizer, sanitize |
| Outras fontes | bootstrap/app.php | — |
| Outras fontes | bootstrap/cache/packages.php | — |
| Outras fontes | bootstrap/cache/services.php | — |
| Outras fontes | bootstrap/providers.php | — |
| Outras fontes | config/app.php | — |
| Outras fontes | config/auth.php | — |
| Outras fontes | config/cache.php | — |
| Outras fontes | config/database.php | — |
| Outras fontes | config/filesystems.php | — |
| Outras fontes | config/fortify.php | — |
| Outras fontes | config/inertia.php | — |
| Outras fontes | config/logging.php | — |
| Outras fontes | config/mail.php | — |
| Outras fontes | config/queue.php | — |
| Outras fontes | config/services.php | — |
| Outras fontes | config/session.php | — |
| Outras fontes | config/telescope.php | — |
| Outras fontes | database/factories/TeamFactory.php | TeamFactory, definition, personal, trashed |
| Outras fontes | database/factories/TeamInvitationFactory.php | TeamInvitationFactory, definition, accepted, expired, expiresIn |
| Outras fontes | database/factories/UserFactory.php | UserFactory, definition, configure, unverified, withTwoFactor |
| Outras fontes | database/migrations/0001_01_01_000000_create_users_table.php | extends, up, down |
| Outras fontes | database/migrations/0001_01_01_000001_create_cache_table.php | extends, up, down |
| Outras fontes | database/migrations/0001_01_01_000002_create_jobs_table.php | extends, up, down |
| Outras fontes | database/migrations/2024_01_01_000000_create_passkeys_table.php | extends, up, down |
| Outras fontes | database/migrations/2025_08_14_170933_add_two_factor_columns_to_users_table.php | extends, up, down |
| Outras fontes | database/migrations/2026_01_27_000001_create_teams_table.php | extends, up, down |
| Outras fontes | database/migrations/2026_01_27_000002_add_current_team_id_to_users_table.php | extends, up, down |
| Outras fontes | database/migrations/2026_08_18_231449_create_telescope_entries_table.php | extends, getConnection, up, down |
| Outras fontes | database/migrations/2026_09_29_000001_create_solar_erp_tables.php | extends, up, down |
| Outras fontes | database/migrations/2026_10_01_000001_create_inventory_items_table.php | extends, up, down |
| Outras fontes | database/migrations/2026_10_01_000002_create_inventory_movements_table.php | extends, up, down |
| Outras fontes | database/migrations/2026_10_01_000003_create_tools_table.php | extends, up, down |
| Outras fontes | database/migrations/2026_10_02_000001_create_maintenance_tables.php | extends, up, down |
| Outras fontes | database/migrations/2026_10_08_000001_add_role_to_users_table.php | extends, up, down |
| Outras fontes | database/migrations/2026_11_25_000001_remove_sku_and_patrimony_code_from_inventory_and_tools_tables.php | extends, up, down |
| Outras fontes | database/migrations/2026_11_25_000002_add_roles_and_allowed_modules_to_users_table.php | extends, up, down |
| Outras fontes | database/migrations/2026_11_25_000003_expand_crm_projects_and_create_attachments_tables.php | extends, up, down |
| Outras fontes | database/migrations/2026_11_26_000001_add_equipment_counts_to_crm_tables.php | extends, up, down |
| Outras fontes | database/migrations/2026_11_27_000001_add_thumbnail_to_inventory_items_table.php | extends, up, down |
| Outras fontes | database/migrations/2026_11_29_160119_add_responsible_engineer_name_and_project_activities_table.php | extends, up, down |
| Outras fontes | database/migrations/2026_11_29_163454_create_project_module_settings_table.php | extends, up, down |
| Outras fontes | database/seeders/DatabaseSeeder.php | DatabaseSeeder, run |
| Outras fontes | database/seeders/ProjectSeeder.php | ProjectSeeder, run |
| Outras fontes | eslint.config.js | — |
| Outras fontes | public/index.php | — |
| Outras fontes | resources/css/app.css | — |
| Páginas | resources/js/actions/App/Http/Controllers/Admin/index.ts | Admin |
| Páginas | resources/js/actions/App/Http/Controllers/Admin/UserManagementController.ts | UserManagementController |
| Páginas | resources/js/actions/App/Http/Controllers/DashboardController.ts | DashboardController, DashboardControllerForm |
| Páginas | resources/js/actions/App/Http/Controllers/index.ts | Controllers |
| Páginas | resources/js/actions/App/Http/Controllers/Settings/index.ts | Settings |
| Páginas | resources/js/actions/App/Http/Controllers/Settings/ProfileController.ts | ProfileController |
| Páginas | resources/js/actions/App/Http/Controllers/Settings/SecurityController.ts | SecurityController |
| Páginas | resources/js/actions/App/Http/Controllers/Teams/index.ts | Teams |
| Páginas | resources/js/actions/App/Http/Controllers/Teams/TeamController.ts | TeamController |
| Páginas | resources/js/actions/App/Http/Controllers/Teams/TeamInvitationController.ts | TeamInvitationController |
| Páginas | resources/js/actions/App/Http/Controllers/Teams/TeamMemberController.ts | TeamMemberController |
| Páginas | resources/js/actions/App/Http/index.ts | Http |
| Páginas | resources/js/actions/App/index.ts | App |
| Páginas | resources/js/actions/App/Modules/Construction/Controllers/index.ts | Controllers |
| Páginas | resources/js/actions/App/Modules/Construction/Controllers/RdoController.ts | RdoController |
| Páginas | resources/js/actions/App/Modules/Construction/index.ts | Construction |
| Páginas | resources/js/actions/App/Modules/Crm/Controllers/CrmController.ts | CrmController |
| Páginas | resources/js/actions/App/Modules/Crm/Controllers/index.ts | Controllers |
| Páginas | resources/js/actions/App/Modules/Crm/index.ts | Crm |
| Páginas | resources/js/actions/App/Modules/index.ts | Modules |
| Páginas | resources/js/actions/App/Modules/Inventory/Controllers/index.ts | Controllers |
| Páginas | resources/js/actions/App/Modules/Inventory/Controllers/InventoryItemController.ts | InventoryItemController |
| Páginas | resources/js/actions/App/Modules/Inventory/Controllers/InventoryMovementController.ts | InventoryMovementController |
| Páginas | resources/js/actions/App/Modules/Inventory/index.ts | Inventory |
| Páginas | resources/js/actions/App/Modules/Maintenance/Controllers/index.ts | Controllers |
| Páginas | resources/js/actions/App/Modules/Maintenance/Controllers/MaintenanceController.ts | MaintenanceController |
| Páginas | resources/js/actions/App/Modules/Maintenance/index.ts | Maintenance |
| Páginas | resources/js/actions/App/Modules/Projects/Controllers/index.ts | Controllers |
| Páginas | resources/js/actions/App/Modules/Projects/Controllers/ProjectController.ts | ProjectController |
| Páginas | resources/js/actions/App/Modules/Projects/index.ts | Projects |
| Páginas | resources/js/actions/App/Modules/Tooling/Controllers/index.ts | Controllers |
| Páginas | resources/js/actions/App/Modules/Tooling/Controllers/ResponsibilityTermController.ts | ResponsibilityTermController |
| Páginas | resources/js/actions/App/Modules/Tooling/Controllers/ToolController.ts | ToolController |
| Páginas | resources/js/actions/App/Modules/Tooling/index.ts | Tooling |
| Outras fontes | resources/js/actions/Illuminate/index.ts | Illuminate |
| Outras fontes | resources/js/actions/Illuminate/Routing/index.ts | Routing |
| Outras fontes | resources/js/actions/Illuminate/Routing/RedirectController.ts | RedirectController, RedirectControllerForm |
| Outras fontes | resources/js/actions/Inertia/Controller.ts | Controller, ControllerForm |
| Outras fontes | resources/js/actions/Inertia/DevTools/Http/EntriesController.ts | EntriesController |
| Outras fontes | resources/js/actions/Inertia/DevTools/Http/index.ts | Http |
| Outras fontes | resources/js/actions/Inertia/DevTools/index.ts | DevTools |
| Outras fontes | resources/js/actions/Inertia/index.ts | Inertia |
| Outras fontes | resources/js/actions/Laravel/Fortify/Http/Controllers/AuthenticatedSessionController.ts | AuthenticatedSessionController |
| Outras fontes | resources/js/actions/Laravel/Fortify/Http/Controllers/ConfirmablePasswordController.ts | ConfirmablePasswordController |
| Outras fontes | resources/js/actions/Laravel/Fortify/Http/Controllers/ConfirmedPasswordStatusController.ts | ConfirmedPasswordStatusController |
| Outras fontes | resources/js/actions/Laravel/Fortify/Http/Controllers/ConfirmedTwoFactorAuthenticationController.ts | ConfirmedTwoFactorAuthenticationController |
| Outras fontes | resources/js/actions/Laravel/Fortify/Http/Controllers/EmailVerificationNotificationController.ts | EmailVerificationNotificationController |
| Outras fontes | resources/js/actions/Laravel/Fortify/Http/Controllers/EmailVerificationPromptController.ts | EmailVerificationPromptController |
| Outras fontes | resources/js/actions/Laravel/Fortify/Http/Controllers/index.ts | Controllers |
| Outras fontes | resources/js/actions/Laravel/Fortify/Http/Controllers/NewPasswordController.ts | NewPasswordController |
| Outras fontes | resources/js/actions/Laravel/Fortify/Http/Controllers/PasswordResetLinkController.ts | PasswordResetLinkController |
| Outras fontes | resources/js/actions/Laravel/Fortify/Http/Controllers/RecoveryCodeController.ts | RecoveryCodeController |
| Outras fontes | resources/js/actions/Laravel/Fortify/Http/Controllers/TwoFactorAuthenticatedSessionController.ts | TwoFactorAuthenticatedSessionController |
| Outras fontes | resources/js/actions/Laravel/Fortify/Http/Controllers/TwoFactorAuthenticationController.ts | TwoFactorAuthenticationController |
| Outras fontes | resources/js/actions/Laravel/Fortify/Http/Controllers/TwoFactorQrCodeController.ts | TwoFactorQrCodeController |
| Outras fontes | resources/js/actions/Laravel/Fortify/Http/Controllers/TwoFactorSecretKeyController.ts | TwoFactorSecretKeyController |
| Outras fontes | resources/js/actions/Laravel/Fortify/Http/Controllers/VerifyEmailController.ts | VerifyEmailController |
| Outras fontes | resources/js/actions/Laravel/Fortify/Http/index.ts | Http |
| Outras fontes | resources/js/actions/Laravel/Fortify/index.ts | Fortify |
| Outras fontes | resources/js/actions/Laravel/index.ts | Laravel |
| Outras fontes | resources/js/actions/Laravel/Passkeys/Http/Controllers/index.ts | Controllers |
| Outras fontes | resources/js/actions/Laravel/Passkeys/Http/Controllers/PasskeyConfirmationController.ts | PasskeyConfirmationController |
| Outras fontes | resources/js/actions/Laravel/Passkeys/Http/Controllers/PasskeyLoginController.ts | PasskeyLoginController |
| Outras fontes | resources/js/actions/Laravel/Passkeys/Http/Controllers/PasskeyRegistrationController.ts | PasskeyRegistrationController |
| Outras fontes | resources/js/actions/Laravel/Passkeys/Http/index.ts | Http |
| Outras fontes | resources/js/actions/Laravel/Passkeys/index.ts | Passkeys |
| Outras fontes | resources/js/actions/Laravel/Telescope/Http/Controllers/CacheController.ts | CacheController |
| Outras fontes | resources/js/actions/Laravel/Telescope/Http/Controllers/ClientRequestController.ts | ClientRequestController |
| Outras fontes | resources/js/actions/Laravel/Telescope/Http/Controllers/CommandsController.ts | CommandsController |
| Outras fontes | resources/js/actions/Laravel/Telescope/Http/Controllers/DumpController.ts | DumpController |
| Outras fontes | resources/js/actions/Laravel/Telescope/Http/Controllers/EntriesController.ts | EntriesController |
| Outras fontes | resources/js/actions/Laravel/Telescope/Http/Controllers/EventsController.ts | EventsController |
| Outras fontes | resources/js/actions/Laravel/Telescope/Http/Controllers/ExceptionController.ts | ExceptionController |
| Outras fontes | resources/js/actions/Laravel/Telescope/Http/Controllers/GatesController.ts | GatesController |
| Outras fontes | resources/js/actions/Laravel/Telescope/Http/Controllers/HomeController.ts | HomeController |
| Outras fontes | resources/js/actions/Laravel/Telescope/Http/Controllers/index.ts | Controllers |
| Outras fontes | resources/js/actions/Laravel/Telescope/Http/Controllers/LogController.ts | LogController |
| Outras fontes | resources/js/actions/Laravel/Telescope/Http/Controllers/MailController.ts | MailController |
| Outras fontes | resources/js/actions/Laravel/Telescope/Http/Controllers/MailEmlController.ts | MailEmlController |
| Outras fontes | resources/js/actions/Laravel/Telescope/Http/Controllers/MailHtmlController.ts | MailHtmlController |
| Outras fontes | resources/js/actions/Laravel/Telescope/Http/Controllers/ModelsController.ts | ModelsController |
| Outras fontes | resources/js/actions/Laravel/Telescope/Http/Controllers/MonitoredTagController.ts | MonitoredTagController |
| Outras fontes | resources/js/actions/Laravel/Telescope/Http/Controllers/NotificationsController.ts | NotificationsController |
| Outras fontes | resources/js/actions/Laravel/Telescope/Http/Controllers/QueriesController.ts | QueriesController |
| Outras fontes | resources/js/actions/Laravel/Telescope/Http/Controllers/QueueBatchesController.ts | QueueBatchesController |
| Outras fontes | resources/js/actions/Laravel/Telescope/Http/Controllers/QueueController.ts | QueueController |
| Outras fontes | resources/js/actions/Laravel/Telescope/Http/Controllers/RecordingController.ts | RecordingController |
| Outras fontes | resources/js/actions/Laravel/Telescope/Http/Controllers/RedisController.ts | RedisController |
| Outras fontes | resources/js/actions/Laravel/Telescope/Http/Controllers/RequestsController.ts | RequestsController |
<!-- specsfy:documentator:end -->
