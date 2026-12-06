CREATE TABLE [dbo].[Menus]
(
	[Id] BIGINT IDENTITY(1,1) PRIMARY KEY,
    [UnqGUID] UNIQUEIDENTIFIER NOT NULL DEFAULT NEWID(),
    [WhiteLabelId] BIGINT NOT NULL FOREIGN KEY REFERENCES [dbo].[WhiteLabels]([Id]),
    [MenuName] NVARCHAR(100) NOT NULL,
    [PathName] NVARCHAR(100) NULL,
    [IsSideBarMenu] BIT NOT NULL DEFAULT (0),
    [ComponentName] NVARCHAR(100) NULL,
    [Icon] NVARCHAR(100) NULL,
    [MenuOrder] int NULL,
    [SidebarPathname] nvarchar(100) NULL,
    [IsDeleted] BIT NOT NULL DEFAULT (0),
    [CreatedBy] UNIQUEIDENTIFIER NULL,
    [CreatedOn] DATETIME NOT NULL DEFAULT (GETUTCDATE()),
    [UpdatedBy] UNIQUEIDENTIFIER NULL,
    [UpdatedOn] DATETIME NULL
)
