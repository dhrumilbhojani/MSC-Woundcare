CREATE TABLE [dbo].[WoundTypesChronicUlcerCodeMappings]
(
	[Id] BIGINT IDENTITY (1, 1) NOT NULL,
    [UnqGUID] UNIQUEIDENTIFIER NOT NULL DEFAULT NEWID(), 
    [WhiteLabelId] BIGINT NULL, 
    [WoundTypeId] BIGINT NULL, 
    [ChronicUlcerCodeId] BIGINT NULL, 
    [IsActive] BIT NOT NULL DEFAULT 1, 
    [IsDeleted] BIT NOT NULL DEFAULT 0, 
    [CreatedBy] UNIQUEIDENTIFIER NULL, 
    [CreatedOn] DATETIME NOT NULL DEFAULT (GETUTCDATE()), 
    [UpdatedBy] UNIQUEIDENTIFIER NULL, 
    [UpdatedOn] DATETIME NULL,
    CONSTRAINT PK_WoundTypesChronicUlcerCodeMappings PRIMARY KEY (Id), 
    CONSTRAINT [FK_WoundTypesChronicUlcerCodeMappings_WoundTypes] FOREIGN KEY ([WoundTypeID]) REFERENCES [WoundTypes]([Id]), 
    CONSTRAINT [FK_WoundTypesChronicUlcerCodeMappings_ChronicUlcerCodes] FOREIGN KEY ([ChronicUlcerCodeId]) REFERENCES [ChronicUlcerCodes]([Id]),
    CONSTRAINT [FK_WoundTypesChronicUlcerCodeMappings_WhiteLabels] FOREIGN KEY ([WhiteLabelId]) REFERENCES [WhiteLabels]([Id])
)
