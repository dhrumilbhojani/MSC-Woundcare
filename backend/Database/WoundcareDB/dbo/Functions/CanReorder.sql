CREATE FUNCTION dbo.CanReorder
(
    @pOrderGuid UNIQUEIDENTIFIER
)
RETURNS BIT
AS
BEGIN
    DECLARE @vEpisodeID UNIQUEIDENTIFIER;
    DECLARE @vOrderStatus NVARCHAR(100);
    DECLARE @vOrderCount INT;
    DECLARE @vOrderDate DATETIME;

    -- Get order details
    SELECT
        @vEpisodeID = O.EpisodeId,
        @vOrderStatus = O.OrderStatus,
        @vOrderDate = O.CreatedOn
    FROM Orders O
    WHERE O.UnqGUID = @pOrderGuid;

    -- Order must be confirmed
    IF ISNULL(@vOrderStatus, '') <> 'Confirmed by mfg'
        RETURN 0;

    -- No newer confirmed order for same episode
    IF EXISTS (
        SELECT 1
        FROM Orders O
        WHERE O.EpisodeId = @vEpisodeID
          AND O.CreatedOn > @vOrderDate
          AND O.OrderStatus = 'Confirmed by mfg'
    )
        RETURN 0;

    -- Max 8 confirmed orders in last 1 year (UTC)
    SELECT
        @vOrderCount = COUNT(O.Id)
    FROM Orders O
    WHERE O.EpisodeId = @vEpisodeID
      AND O.IsDeleted = 0
      AND O.CreatedOn > DATEADD(YEAR, -1, GETUTCDATE())

    IF @vOrderCount >= 8
        RETURN 0;

    RETURN 1;
END;