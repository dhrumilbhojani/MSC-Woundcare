CREATE TABLE [dbo].[Products]
(
	[Id] BIGINT NOT NULL, 
    [UnqGUID] UNIQUEIDENTIFIER NOT NULL DEFAULT NEWID(), 
    [WhiteLabelId] BIGINT NOT NULL, 
    [OrganizationId] BIGINT NOT NULL, 
    [Name] NVARCHAR(200) NULL, 
    [ManufactureId] BIGINT NULL, 
    [QCode] NVARCHAR(100) NULL, 
    [ProductDescription] NVARCHAR(MAX) NULL, 
    [NationalASP] DECIMAL(18,2) NULL, 
    [MUELimit] INT NULL, 
    [IsActive] BIT NOT NULL DEFAULT 1, 
    [IsDeleted] BIT NOT NULL DEFAULT 0, 
    [CreatedBy] UNIQUEIDENTIFIER NULL, 
    [CreatedOn] DATETIME NOT NULL DEFAULT (GETUTCDATE()), 
    [UpdatedBy] UNIQUEIDENTIFIER NULL, 
    [UpdatedOn] DATETIME NULL,
    CONSTRAINT PK_Products PRIMARY KEY(Id),
    CONSTRAINT FK_Products_Organizations FOREIGN KEY (OrganizationId) REFERENCES Organizations(Id),
    CONSTRAINT FK_Products_WhiteLabels FOREIGN KEY (WhiteLabelId) REFERENCES WhiteLabels(Id), 
    CONSTRAINT [FK_Products_Manufacturers] FOREIGN KEY ([ManufactureId]) REFERENCES [Manufacturers]([Id])
)
