CREATE TABLE [dbo].[ProductMediaStorage]
(
	[Id] BIGINT IDENTITY (1, 1) NOT NULL,
    [UnqGUID] UNIQUEIDENTIFIER NOT NULL DEFAULT NEWID(), 
    [ProductId] BIGINT NOT NULL, 
    [DocumentUrl] NVARCHAR(500) NULL, 
    [DocumentName] NVARCHAR(100) NULL, 
    [DocumentExtention] NVARCHAR(50) NULL, 
    [DocumentSize] NVARCHAR(50) NULL, 
    [IsDeleted] BIT NULL DEFAULT 0, 
    [CreatedBy] UNIQUEIDENTIFIER NULL, 
    [CreatedOn] DATETIME NOT NULL DEFAULT (GETUTCDATE()), 
    [UpdatedBy] UNIQUEIDENTIFIER NULL, 
    [UpdatedOn] DATETIME NULL,
    CONSTRAINT PK_ProductMediaStorage Primary key(Id), 
    CONSTRAINT [FK_ProductMediaStorage_Product] FOREIGN KEY ([ProductId]) REFERENCES [Products]([Id])
)
