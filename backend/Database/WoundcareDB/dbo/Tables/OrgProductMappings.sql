CREATE TABLE [dbo].[OrgProductMappings]
(
	[Id] BIGINT IDENTITY (1, 1) NOT NULL,
    [UnqGUID] UNIQUEIDENTIFIER NOT NULL DEFAULT NEWID(), 
    [WhiteLabelId] BIGINT NOT NULL, 
    [OrganizationId] BIGINT NOT NULL, 
    [ProductId] BIGINT NOT NULL, 
    [DiscountRate] DECIMAL(18, 2) NULL, 
    [Price] DECIMAL(18, 2) NULL, 
    [IsActive] BIT NOT NULL DEFAULT 1, 
    [IsDeleted] BIT NOT NULL DEFAULT 0, 
    [CreatedBy] UNIQUEIDENTIFIER NULL, 
    [CreatedOn] DATETIME NOT NULL DEFAULT (GETUTCDATE()), 
    [UpdatedBy] UNIQUEIDENTIFIER NULL, 
    [UpdatedOn] DATETIME NULL,
    CONSTRAINT PK_OrgProductMapping PRIMARY KEY(Id), 
    CONSTRAINT [FK_OrgProductMappings_WhiteLabel] FOREIGN KEY ([WhiteLabelId]) REFERENCES [WhiteLabels]([Id]), 
    CONSTRAINT [FK_OrgProductMappings_Organization] FOREIGN KEY ([OrganizationId]) REFERENCES [Organizations]([Id]), 
    CONSTRAINT [FK_OrgProductMappings_Product] FOREIGN KEY ([ProductId]) REFERENCES [Products]([Id])
)
