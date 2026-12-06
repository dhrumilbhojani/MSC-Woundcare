CREATE TABLE [dbo].[WoundTypesICDCodeMappings]
(
	[Id] BIGINT IDENTITY (1, 1) NOT NULL,
    [UnqGUID] UNIQUEIDENTIFIER NOT NULL DEFAULT NEWID(), 
    [WhiteLabelId] BIGINT NULL, 
    [WoundTypeId] BIGINT NULL, 
    [ICDCodeId] BIGINT NULL, 
    [IsActive] BIT NOT NULL DEFAULT 1, 
    [IsDeleted] BIT NOT NULL DEFAULT 0, 
    [CreatedBy] UNIQUEIDENTIFIER NULL, 
    [CreatedOn] DATETIME NOT NULL DEFAULT (GETUTCDATE()), 
    [UpdatedBy] UNIQUEIDENTIFIER NULL, 
    [UpdatedOn] DATETIME NULL,
    CONSTRAINT PK_WoundTypesICDCodeMappings PRIMARY KEY (Id), 
    CONSTRAINT [FK_WoundTypesICDCodeMappings_WoundTypes] FOREIGN KEY ([WoundTypeID]) REFERENCES [WoundTypes]([Id]), 
    CONSTRAINT [FK_WoundTypesICDCodeMappings_ICD10Codes] FOREIGN KEY ([ICDCodeId]) REFERENCES [ICD10Codes]([Id]),
    CONSTRAINT [FK_WoundTypesICDCodeMappings_WhiteLabels] FOREIGN KEY ([WhiteLabelId]) REFERENCES [WhiteLabels]([Id])
)
