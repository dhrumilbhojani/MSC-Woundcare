import React, { useEffect, useState } from "react";
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Image,
} from "@react-pdf/renderer";
import { OrderFormPdfTitle } from "../../../../validation/OrderFormPdfTitle";
import type { OrderFormPdfData } from "../../types/orderTypes";
import { formatUSCurrency } from "../../../../utils/formatters";
import moment from "moment-timezone";
import dataConstant from "../../../../constants/dataConstants";

const styles = StyleSheet.create({
  page: {
    fontFamily: "Helvetica",
    padding: 12,
  },

  container: {},

  logo: {
    width: "100%",
    height: 48,
    alignSelf: "center",
    objectFit: "contain",
    marginBottom: 8,
  },

  title: {
    textAlign: "center",
    fontSize: 18,
    lineHeight: 1.25,
    fontWeight: "bold",
    marginBottom: 8,
  },

  sectionTitle: {
    fontSize: 12,
    fontWeight: "semibold",
    lineHeight: 1.25,
    marginBottom: 6,
  },

  row: {
    flexDirection: "row",
    flexWrap: "wrap",
    width: "100%",
    marginHorizontal: -5,
  },

  full: { width: "100%", marginBottom: 10, paddingHorizontal: 5 },
  half: { width: "50%", marginBottom: 10, paddingHorizontal: 5 },
  third: { width: "33.33%", marginBottom: 10, paddingHorizontal: 5 },

  label: {
    backgroundColor: "#f2f2f2",
    border: "1px solid #c8c8c8",
    paddingHorizontal: 6,
    paddingVertical: 5,
    fontWeight: "medium",
    fontSize: 10,
  },

  value: {
    border: "1px solid #c8c8c8",
    paddingHorizontal: 6,
    paddingVertical: 5,
    fontSize: 10,
  },

  field: {},

  inlineRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginBottom: 2,
  },

  inlineLabel: {
    fontSize: 10,
  },

  inlineValue: {
    fontSize: 10,
    fontWeight: "bold",
    marginLeft: 2,
  },
  table: {
    display: "table",
    width: "auto",
    borderStyle: "solid",
    borderWidth: 1,
    borderColor: "#c8c8c8",
    marginTop: 10,
  },
  tableRow: { flexDirection: "row" },
  tableColHeader: {
    width: "20%",
    borderStyle: "solid",
    borderWidth: 1,
    borderColor: "#c8c8c8",
    backgroundColor: "#f2f2f2",
    padding: 4,
    fontWeight: "bold",
    fontSize: 10,
  },
  tableCol: {
    width: "20%",
    borderStyle: "solid",
    borderWidth: 1,
    borderColor: "#c8c8c8",
    padding: 4,
    fontSize: 10,
  },
  tableColAmount: {
    width: "20%",
    borderStyle: "solid",
    borderWidth: 1,
    borderColor: "#c8c8c8",
    padding: 4,
    fontSize: 10,
    textAlign: "right",
  },
  totalRow: { flexDirection: "row", marginTop: 4 },
  totalLabel: {
    width: "60%",
    padding: 4,
    fontWeight: "bold",
    textAlign: "right",
    fontSize: 10,
  },
  totalValue: {
    width: "20%",
    padding: 4,
    fontWeight: "bold",
    textAlign: "right",
    fontSize: 10,
  },

  dateRow: {
    flexDirection: "row",
    gap: 4,
  },

  dateLabel: {
    fontSize: 10,
  },

  dateValue: {
    width: "auto",
    borderBottomWidth: 1,
    borderBottomColor: "#000",
    textAlign: "center",
    fontSize: 10,
  },
});
interface OrderFormPdfDocumentProps {
  pdfData: OrderFormPdfData;
  logoUrl?: string;
}
export default function OrderFormPdfDocument({
  pdfData,
  logoUrl,
}: OrderFormPdfDocumentProps) {
  const totalQty = pdfData.productItem.reduce(
    (sum, i) => sum + Number(i.quantity || 0),
    0
  );
  const totalAmount = pdfData.productItem.reduce(
    (sum, i) => sum + Number(i.grossAmt || 0),
    0
  );

  const totalPrice = pdfData.productItem.reduce(
    (sum, i) => sum + Number(i.price || 0),
    0
  );
  const totalCoverage = pdfData.productItem
    .reduce((sum, i) => sum + Number(i.area * i.quantity || 0), 0);

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.container}>
          <Image src={logoUrl} style={styles.logo} />
          <Text style={styles.title}>ORDER FORM</Text>

          {/* ---------- ORDER INFO ---------- */}
          <View style={styles.row}>
            <Text
              style={[
                styles.sectionTitle,
                { flex: "1 1 0", marginBottom: 5, paddingHorizontal: 5 },
              ]}
            >
              Order Info
            </Text>
            <View
              style={[
                styles.dateRow,
                { marginBottom: 5, paddingHorizontal: 5 },
              ]}
            >
              <Text style={styles.dateLabel}>Date:</Text>
              <Text
                style={[
                  styles.dateValue,
                  { marginBottom: 0, paddingBottom: 0 },
                ]}
              >
                {moment().format(dataConstant.dateFormat.dateFormatUSFormat)}
              </Text>
            </View>
          </View>

          <View style={styles.row}>
            <View style={[styles.half, styles.field]}>
              <Text style={styles.label}>{OrderFormPdfTitle.patientId}</Text>
              <Text style={styles.value}>{pdfData?.patientId}</Text>
            </View>

            <View style={[styles.half, styles.field]}>
              <Text style={styles.label}>{OrderFormPdfTitle.orderEmail}</Text>
              <Text style={styles.value}>{pdfData?.orderEmail}</Text>
            </View>

            <View style={[styles.half, styles.field]}>
              <Text style={styles.label}>
                {" "}
                {OrderFormPdfTitle.companyFacility}
              </Text>
              <Text style={styles.value}>{pdfData?.companyFacility}</Text>
            </View>
            <View style={[styles.half, styles.field]}>
              <Text style={styles.label}> {OrderFormPdfTitle.salesRep}</Text>
              <Text style={styles.value}>{pdfData?.saleRep}</Text>
            </View>

            {/* <View style={[styles.half, styles.field]}>
              <Text style={styles.label}> {OrderFormPdfTitle.title}</Text>
              <Text style={styles.value}>{pdfData?.title}</Text>
            </View> */}
            <View style={[styles.half, styles.field]}>
              <Text style={styles.label}> {OrderFormPdfTitle.address}</Text>
              <Text style={styles.value}>{pdfData?.address}</Text>
            </View>

            <View style={[styles.half, styles.field]}>
              <Text style={styles.label}>
                {" "}
                {OrderFormPdfTitle.shippingSpeed}
              </Text>
              <Text style={styles.value}>{pdfData?.shippingSpeed}</Text>
            </View>
            {/* <View style={[styles.half, styles.field]}>
              <Text style={styles.label}>
                {" "}
                {OrderFormPdfTitle.shippingInfo}
              </Text>
              <Text style={styles.value}>{pdfData?.shippingInfo}</Text>
            </View> */}
            <View style={[styles.half, styles.field]}>
              <Text style={styles.label}> {OrderFormPdfTitle.contactName}</Text>
              <Text style={styles.value}>{pdfData?.facilityContactName}</Text>
            </View>
            <View style={[styles.half, styles.field]}>
              <Text style={styles.label}>
                {" "}
                {OrderFormPdfTitle.contactPhone}
              </Text>
              <Text style={styles.value}>
                {pdfData?.facilityContactPhoneNo}
              </Text>
            </View>
            <View style={[styles.full, styles.field]}>
              <Text style={styles.label}> {OrderFormPdfTitle.note}</Text>
              <Text style={styles.value}>{pdfData?.notes}</Text>
            </View>
          </View>

          {/* Patient Info */}
          <Text style={styles.sectionTitle}>Order Details</Text>
          {/* Table */}
          <View style={styles.table}>
            {/* Table Header */}
            <View style={styles.tableRow}>
              <Text style={styles.tableColHeader}>
                {OrderFormPdfTitle.description}
              </Text>
              <Text style={styles.tableColHeader}>
                {OrderFormPdfTitle.size}
              </Text>
              <Text style={styles.tableColHeader}>{OrderFormPdfTitle.qty}</Text>
              <Text style={styles.tableColHeader}>
                {OrderFormPdfTitle.unitPrice}
              </Text>
              <Text style={styles.tableColHeader}>
                {OrderFormPdfTitle.amount}
              </Text>
            </View>

            {/* Table Rows */}
            {pdfData.productItem.map((item, index) => (
              <View style={styles.tableRow} key={index}>
                <Text style={styles.tableCol}>
                  {index === 0 ? pdfData.productName : ""}
                </Text>
                <Text style={styles.tableCol}>{item.sizeDesc}</Text>
                <Text style={styles.tableCol}>{formatUSCurrency(item.quantity, false)}</Text>
                <Text style={styles.tableColAmount}>
                  {formatUSCurrency(item.price)}
                </Text>
                <Text style={styles.tableColAmount}>
                  {formatUSCurrency(item.grossAmt)}
                </Text>
              </View>
            ))}

            {/* Totals Row */}
            <View style={styles.tableRow}>
              <Text style={[styles.tableCol, { fontWeight: "bold" }]}>
                Total:
              </Text>
              <Text style={styles.tableCol}>{formatUSCurrency(totalCoverage, false)} cm²</Text>
              <Text style={styles.tableCol}>{formatUSCurrency(totalQty, false)}</Text>
              <Text style={styles.tableColAmount}>
              </Text>
              <Text style={styles.tableColAmount}>
                {formatUSCurrency(totalAmount)}
              </Text>
            </View>
          </View>
        </View>
      </Page>
    </Document>
  );
}
