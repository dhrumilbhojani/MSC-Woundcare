CREATE TABLE [dbo].[ChronicUlcerCodes]
(
	[Id] BIGINT IDENTITY (1, 1) NOT NULL,
    [UnqGUID] UNIQUEIDENTIFIER NOT NULL DEFAULT NEWID(), 
    [WhiteLabelId] BIGINT NULL, 
    [Name] NVARCHAR(100) NULL, 
    [Label] NVARCHAR(300) NULL,
    [IsActive] BIT DEFAULT 1,
    [IsDeleted] BIT DEFAULT 0,
    [CreatedBy] UNIQUEIDENTIFIER NULL, 
    [CreatedOn] DATETIME NOT NULL DEFAULT (GETUTCDATE()), 
    [UpdatedBy] UNIQUEIDENTIFIER NULL, 
    [UpdatedOn] DATETIME NULL,
    CONSTRAINT PK_ChronicUlcerCodes PRIMARY KEY(Id),
    CONSTRAINT [FK_ChronicUlcerCodes_WhiteLabels] FOREIGN KEY ([WhiteLabelId]) REFERENCES [WhiteLabels]([Id])
)
