CREATE TABLE [dbo].[ProductSizeMappings]
(
	[Id] BIGINT NOT NULL, 
    [UnqGUID] UNIQUEIDENTIFIER NOT NULL DEFAULT NEWID(), 
    [ProductId] BIGINT NOT NULL, 
    [SizeUnit] NVARCHAR(50) NULL, 
    [Length] FLOAT NULL, 
    [Width] FLOAT NULL, 
    [MMValue] INT NULL, 
    [DiscSize] FLOAT NULL, 
    [IsDeleted] BIT NOT NULL DEFAULT 0, 
    [IsActive] BIT NOT NULL DEFAULT 1, 
    [CreatedBy] UNIQUEIDENTIFIER NULL, 
    [CreatedOn] DATETIME NOT NULL DEFAULT (GETUTCDATE()), 
    [UpdatedBy] UNIQUEIDENTIFIER NULL, 
    [UpdatedOn] DATETIME NULL,
    [productSizeFHIRId] NVARCHAR (100) NULL,
    CONSTRAINT PK_ProductSizeMappings PRIMARY KEY(Id), 
    CONSTRAINT [FK_ProductSizeMappings_Products] FOREIGN KEY ([ProductId]) REFERENCES [Products]([Id])
)
