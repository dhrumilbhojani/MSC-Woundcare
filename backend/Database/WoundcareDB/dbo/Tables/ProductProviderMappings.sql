CREATE TABLE [dbo].[ProductProviderMappings]
(
	[Id] BIGINT NOT NULL, 
    [UnqGUID] UNIQUEIDENTIFIER NOT NULL DEFAULT NEWID(), 
    [ProductId] BIGINT NOT NULL, 
    [ProviderId] BIGINT NOT NULL, 
    [IsDeleted] BIT NOT NULL DEFAULT 0, 
    [IsActive] BIT NOT NULL DEFAULT 1, 
    [CreatedBy] UNIQUEIDENTIFIER NULL, 
    [CreatedOn] DATETIME NOT NULL DEFAULT (GETUTCDATE()), 
    [UpdatedBy] UNIQUEIDENTIFIER NULL, 
    [UpdatedOn] DATETIME NULL,
    CONSTRAINT PK_ProductProviderMappings PRIMARY KEY(Id), 
    CONSTRAINT [FK_ProductProviderMappings_Products] FOREIGN KEY ([ProductId]) REFERENCES [Products]([Id]), 
    CONSTRAINT [FK_ProductProviderMappings_Providers] FOREIGN KEY ([ProviderId]) REFERENCES [Providers]([Id])
)
