CREATE TABLE [dbo].[FieldValueDetails]
(
	[Id] BIGINT IDENTITY (1, 1) NOT NULL,
    [UnqGUID] UNIQUEIDENTIFIER NOT NULL DEFAULT NEWID(), 
    [WhiteLabelId] BIGINT NOT NULL, 
    [WoundTypeId] BIGINT NULL, 
    [FieldName] NVARCHAR(100) NULL, 
    [ValueDesc] NVARCHAR(100) NULL, 
    [IsActive] BIT NOT NULL DEFAULT 1, 
    [IsDeleted] BIT NOT NULL DEFAULT 0, 
    [CreatedBy] UNIQUEIDENTIFIER NULL, 
    [CreatedOn] DATETIME NOT NULL DEFAULT (GETUTCDATE()), 
    [UpdatedBy] UNIQUEIDENTIFIER NULL, 
    [UpdatedOn] DATETIME NULL,
    CONSTRAINT PK_FieldValueDetails PRIMARY KEY(Id), 
    CONSTRAINT [FK_FieldValueDetails_WhiteLabels] FOREIGN KEY ([WhiteLabelId]) REFERENCES [WhiteLabels]([Id]), 
    CONSTRAINT [FK_FieldValueDetails_WoundTypes] FOREIGN KEY ([WoundTypeId]) REFERENCES [WoundTypes]([Id])
)
