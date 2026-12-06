CREATE FUNCTION [dbo].[GetOrderNetAmount]
(
    @pOrderId BIGINT
)
RETURNS DECIMAL(18,2)
AS
BEGIN
    DECLARE @vNetAmt DECIMAL(18,2);

    -- Get the WhiteLabel Id where IsDeleted = 0
    SELECT @vNetAmt = SUM(NetAmt)
    FROM OrderProductItems
    WHERE OrderId = @pOrderId AND IsDeleted = 0;

    RETURN @vNetAmt;
END;
GO