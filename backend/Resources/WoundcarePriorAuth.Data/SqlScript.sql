CREATE TABLE [dbo].[WhiteLabels] (
    [Id] BIGINT IDENTITY(1,1) PRIMARY KEY,
    [UnqGUID] UNIQUEIDENTIFIER NOT NULL DEFAULT NEWID(),
    [Name] NVARCHAR(200) NOT NULL,
    [Domain] NVARCHAR(100) NULL,
    [LogoUrl] NVARCHAR(500) NULL,
    [FaviconIconUrl] NVARCHAR(500) NULL,
    [CreatedBy] UNIQUEIDENTIFIER NULL,
    [CreatedOn] DATETIME NOT NULL DEFAULT (GETUTCDATE()),
    [IsActive] BIT NOT NULL DEFAULT (1),
    [UpdatedBy] UNIQUEIDENTIFIER NULL,
    [UpdatedOn] DATETIME NULL,
    [IsDeleted] BIT NOT NULL DEFAULT (0)
);

CREATE TABLE [dbo].[Users] (
    [Id] BIGINT IDENTITY(1,1) PRIMARY KEY,
    [UnqGUID] UNIQUEIDENTIFIER NOT NULL, 
    [EntraUserId] NVARCHAR(200) NULL,
    [Email] NVARCHAR(200) NOT NULL,
    [FirstName] NVARCHAR(100) NULL,
    [LastName] NVARCHAR(100) NULL,
    [PhoneNumber] NVARCHAR(50) NULL,
    [UserName] NVARCHAR(200) NOT NULL,
    [IsActive] BIT NOT NULL DEFAULT (1),
    [CreatedBy] NVARCHAR(200) NULL,
    [CreatedOn] DATETIME NOT NULL DEFAULT (GETUTCDATE()),
    [IsDeleted] BIT NOT NULL DEFAULT (0),
    [UpdatedBy] UNIQUEIDENTIFIER NULL,
    [UpdatedOn] DATETIME NULL
);

CREATE TABLE [dbo].[Roles] (
    [Id] BIGINT IDENTITY(1,1) PRIMARY KEY,
    [UnqGUID] UNIQUEIDENTIFIER NOT NULL DEFAULT NEWID(), 
    [RoleName] NVARCHAR(100) NOT NULL,
    [Description] NVARCHAR(200) NULL,
    [CreatedBy] UNIQUEIDENTIFIER NULL,
    [CreatedOn] DATETIME NOT NULL DEFAULT (GETUTCDATE()),
    [IsActive] BIT NOT NULL DEFAULT (1),
    [UpdatedBy] UNIQUEIDENTIFIER NULL,
    [UpdatedOn] DATETIME NULL,
    [IsDeleted] BIT NOT NULL DEFAULT (0)
);

CREATE TABLE [dbo].[Countries] (
    [Id] BIGINT IDENTITY(1,1) PRIMARY KEY,
    [UnqGUID] UNIQUEIDENTIFIER NOT NULL DEFAULT NEWID(),
    [Name] NVARCHAR(100) NOT NULL,
    [CreatedBy] UNIQUEIDENTIFIER NULL,
    [CreatedOn] DATETIME NOT NULL DEFAULT (GETUTCDATE()),
    [IsActive] BIT NOT NULL DEFAULT (1),
    [UpdateBy] UNIQUEIDENTIFIER NULL,
    [UpdatedOn] DATETIME NULL,
    [IsDeleted] BIT NOT NULL DEFAULT (0)
);

CREATE TABLE [dbo].[States] (
    [Id] BIGINT IDENTITY(1,1) PRIMARY KEY,
    [UnqGUID] UNIQUEIDENTIFIER NOT NULL DEFAULT NEWID(),
    [Name] NVARCHAR(100) NOT NULL,
    [CountryId] bigint NOT NULL FOREIGN KEY REFERENCES [dbo].[Countries]([Id]),
    [CreatedBy] UNIQUEIDENTIFIER NULL,
    [CreatedOn] DATETIME NOT NULL DEFAULT (GETUTCDATE()),
    [UpdateBy] UNIQUEIDENTIFIER NULL,
    [UpdatedOn] DATETIME NULL,
    [IsDeleted] BIT NOT NULL DEFAULT (0),
    [IsActive] BIT NOT NULL DEFAULT (1)
);

CREATE TABLE [dbo].[Organizations] (
    [Id] BIGINT IDENTITY(1,1) PRIMARY KEY,
    [UnqGUID] UNIQUEIDENTIFIER NOT NULL DEFAULT NEWID(),
    [WhiteLabelId] bigint NOT NULL FOREIGN KEY REFERENCES [dbo].[WhiteLabels]([Id]),
    [OrgName] NVARCHAR(200) NULL,
    [OganizationType] NVARCHAR(15) NULL,
    [AccountHolderName] NVARCHAR(200) NULL,
    [AccountHolderTitle] NVARCHAR(200) NULL,
    [OrgPhoneNo] NVARCHAR(20) NULL,
    [OrgFax] NVARCHAR(15) NULL,
    [OrgEmail] NVARCHAR(100) NULL,
    [ContactName] NVARCHAR(500) NULL,
    [ContactPhoneNo] NVARCHAR(20) NULL,
    [ContactEmail] NVARCHAR(500) NULL,
    [CountryId] bigint NULL FOREIGN KEY REFERENCES [dbo].[Countries]([Id]),
    [StateId] bigint NULL FOREIGN KEY REFERENCES [dbo].[States]([Id]),
    [ShippingAddress] NVARCHAR(500) NULL,
    [City] NVARCHAR(100) NULL,
    [Zipcode] NVARCHAR(15) NULL,
    [BillingCountryId] bigint NULL FOREIGN KEY REFERENCES [dbo].[Countries]([Id]),
    [BillingStateId] bigint NULL FOREIGN KEY REFERENCES [dbo].[States]([Id]),
    [BillingAddress] NVARCHAR(500) NULL,
    [BillingCity] NVARCHAR(100) NULL,
    [BillingZipcode] NVARCHAR(15) NULL,
    [AccountPayableContactName] NVARCHAR(100) NULL,
    [AccountPayableEmail] NVARCHAR(100) NULL,
    [AccountPayableMobileNo] NVARCHAR(15) NULL,
    [BillingContactName] NVARCHAR(100) NULL,
    [BillingEmail] NVARCHAR(100) NULL,
    [BillingMobileNo] NVARCHAR(15) NULL,
    [BillerType] NVARCHAR(50) NULL,  -- in-house / third-party
    [IndividualOrGroupNPINumber] NVARCHAR(50) NULL,
    [TaxID] NVARCHAR(50) NULL,
    [PTAN] NVARCHAR(50) NULL,
    [SalesRep] NVARCHAR(200) NULL,
    [CreatedBy] UNIQUEIDENTIFIER NULL,
    [CreatedOn] DATETIME NOT NULL DEFAULT (GETUTCDATE()),
    [UpdateBy] UNIQUEIDENTIFIER NULL,
    [UpdatedOn] DATETIME NULL,
    [IsDeleted] BIT NOT NULL DEFAULT (0),
    [IsActive] BIT NOT NULL DEFAULT (1)
);
