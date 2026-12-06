import React from "react";
import NunitoRegular from "../../../assets/fonts/NunitoSans-Regular.ttf";
import NunitoMedium from "../../../assets/fonts/NunitoSans-Medium.ttf";
import NunitoSemiBold from "../../../assets/fonts/NunitoSans-SemiBold.ttf";
import NunitoBold from "../../../assets/fonts/NunitoSans-Bold.ttf";
import OswaldBold from "../../../assets/fonts/Oswald-Bold.ttf";
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Image,
  Font,
} from "@react-pdf/renderer";
import type { IVRPdfData } from "../types/orderTypes";
import { IVRPdfTitle } from "../../../validation/IVRPdfTitle";

Font.register({
  family: "Nunito Sans", // This is the name you will use in your styling
  fonts: [
    {
      src: NunitoRegular,
      fontWeight: 400,
      fontStyle: "normal",
    },
    {
      src: NunitoMedium,
      fontWeight: 500,
      fontStyle: "normal",
    },
    {
      src: NunitoSemiBold,
      fontWeight: 600,
      fontStyle: "normal",
    },
    {
      src: NunitoBold,
      fontWeight: 700,
      fontStyle: "normal",
    },
  ],
});

Font.register({
  family: "Oswald",
  src: OswaldBold,
});

const styles = StyleSheet.create({
  page: {
    fontFamily: "Nunito Sans",
    fontWeight: 400,
    padding: 12,
    color: "#000000",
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
    fontFamily: "Oswald",
    textAlign: "center",
    fontSize: 20,
    lineHeight: 1.25,
    fontWeight: 700,
    marginBottom: 8,
  },

  sectionTitle: {
    fontSize: 12,
    fontWeight: 700,
    lineHeight: 1.25,
    marginBottom: 6,
  },

  row: {
    flexDirection: "row",
    flexWrap: "wrap",
    width: "100%",
    marginHorizontal: -5,
  },

  full: {
    width: "100%",
    marginBottom: 10,
    paddingHorizontal: 5,

    position: "relative",
  },
  half: {
    width: "50%",
    marginBottom: 10,
    paddingHorizontal: 5,
  },
  third: {
    width: "33.33%",
    marginBottom: 10,
    paddingHorizontal: 5,
  },

  label: {
    backgroundColor: "#f2f2f2",
    border: "1px solid #c8c8c8",
    paddingHorizontal: 8,
    paddingVertical: 5,
    fontWeight: 600,
    fontSize: 9,
  },

  value: {
    border: "1px solid #c8c8c8",
    borderTop: "0",
    paddingHorizontal: 8,
    paddingVertical: 5,
    fontSize: 9,
  },

  inlineRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginBottom: 4,
  },

  inlineLabel: {
    fontSize: 9,
    lineHeight: 1.5,
    fontWeight: 600,
  },

  inlineValue: {
    fontSize: 9,
    lineHeight: 1.5,
    fontWeight: 700,
    marginLeft: 2,
  },

  divider: {
    borderBottomWidth: 0.5,
    borderBottomColor: "#C8C8C8",
    marginTop: 5,
    marginBottom: 8,
  },
});
interface IVRPdfDocumentProps {
  pdfData: IVRPdfData;
  logoUrl?: string;
}
export default function IVRPdfDocument({ pdfData, logoUrl }: IVRPdfDocumentProps) {
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.container}>
          <Image src={logoUrl} style={styles.logo} />
          <Text style={styles.title}>INSURANCE VERIFICATION REQUEST</Text>

          {/* Facility Info */}
          <Text style={styles.sectionTitle}>Facility Information</Text>

          <View style={styles.row}>
            <View style={[styles.full]} wrap={false}>
              <Text style={styles.label}>{IVRPdfTitle.representativeName}</Text>
              <Text style={styles.value}>{pdfData?.representativeName}</Text>
            </View>

            <View style={[styles.half]} wrap={false}>
              <Text style={styles.label}> {IVRPdfTitle.physicianName}</Text>
              <Text style={styles.value}>{pdfData?.physicianName}</Text>
            </View>
            <View style={[styles.half]} wrap={false}>
              <Text style={styles.label}> {IVRPdfTitle.practiceName}</Text>
              <Text style={styles.value}>{pdfData?.practiceName}</Text>
            </View>

            <View style={[styles.half]} wrap={false}>
              <Text style={styles.label}> {IVRPdfTitle.physicianNPI}</Text>
              <Text style={styles.value}>{pdfData?.physicianPTAN}</Text>
            </View>
            <View style={[styles.half]} wrap={false}>
              <Text style={styles.label}> {IVRPdfTitle.practicePTAN}</Text>
              <Text style={styles.value}>{pdfData?.practicePTAN}</Text>
            </View>

            <View style={[styles.third]} wrap={false}>
              <Text style={styles.label}> {IVRPdfTitle.physicianNPI}</Text>
              <Text style={styles.value}>{pdfData?.physicianNPI}</Text>
            </View>
            <View style={[styles.third]} wrap={false}>
              <Text style={styles.label}>{IVRPdfTitle?.practiceNPI}</Text>
              <Text style={styles.value}>{pdfData?.practiceNPI}</Text>
            </View>
            <View style={[styles.third]} wrap={false}>
              <Text style={styles.label}>{IVRPdfTitle?.taxID}</Text>
              <Text style={styles.value}>{pdfData?.taxId}</Text>
            </View>
          </View>

          <View style={styles.divider} />

          {/* Patient Info */}
          <Text style={styles.sectionTitle}>Patient Information</Text>

          <View style={styles.row}>
            <View style={[styles.half]} wrap={false}>
              <Text style={styles.label}>{IVRPdfTitle?.patientName}</Text>
              <Text style={styles.value}>{pdfData?.patientName}</Text>
            </View>
            <View style={[styles.half]} wrap={false}>
              <Text style={styles.label}>{IVRPdfTitle?.patientDOB}</Text>
              <Text style={styles.value}>{pdfData?.patientDOB}</Text>
            </View>

            <View style={[styles.half]} wrap={false}>
              <Text style={styles.label}>{IVRPdfTitle?.ofcContactName}</Text>
              <Text style={styles.value}>{pdfData?.ofcContactName}</Text>
            </View>
            <View style={[styles.half]} wrap={false}>
              <Text style={styles.label}>{IVRPdfTitle.ofcContactEmail}</Text>
              <Text style={styles.value}>{pdfData?.ofcContactEmail}</Text>
            </View>

            <View style={[styles.half]} wrap={false}>
              <Text style={styles.label}>{IVRPdfTitle?.primaryInsurance}</Text>
              <Text style={styles.value}>{pdfData?.primaryInsurance}</Text>
            </View>
            <View style={[styles.half]} wrap={false}>
              <Text style={styles.label}>{IVRPdfTitle.memberID}</Text>
              <Text style={styles.value}>{pdfData?.primaryMemberId}</Text>
            </View>

            <View style={[styles.half]} wrap={false}>
              <Text style={styles.label}>{IVRPdfTitle.secondaryInsurance}</Text>
              <Text style={styles.value}>{pdfData?.secondaryInsurance}</Text>
            </View>
            <View style={[styles.half]} wrap={false}>
              <Text style={styles.label}>{IVRPdfTitle.memberID}</Text>
              <Text style={styles.value}>{pdfData?.secondaryMemberId}</Text>
            </View>
          </View>

          {/* Inline QA */}
          <View>
            <View style={styles.inlineRow}>
              <Text style={styles.inlineLabel}>
                {IVRPdfTitle.insuranceCardAttach}
              </Text>
              <Text style={styles.inlineValue}>{pdfData?.copyAttached}</Text>
            </View>
            <View style={styles.inlineRow}>
              <Text style={styles.inlineLabel}>
                {IVRPdfTitle.placeOfService}
              </Text>
              <Text style={styles.inlineValue}>{pdfData?.placeOfService}</Text>
            </View>
            <View style={styles.inlineRow}>
              <Text style={styles.inlineLabel}>
                {IVRPdfTitle.nursingHomeFacility}
              </Text>
              <Text style={styles.inlineValue}>{pdfData?.nursingHome}</Text>
            </View>
            <View style={styles.inlineRow}>
              <Text style={styles.inlineLabel}>
                {IVRPdfTitle.facilityNumber}
              </Text>
              <Text style={styles.inlineValue}>{pdfData?.facilityNumber}</Text>
            </View>
            <View style={[styles.inlineRow, { marginBottom: 10 }]}>
              <Text style={styles.inlineLabel}>{IVRPdfTitle.postPeriod}</Text>
              <Text style={styles.inlineValue}>{pdfData?.postPeriod}</Text>
            </View>
          </View>

          <View style={styles.row}>
            <View style={[styles.half]} wrap={false}>
              <Text style={styles.label}>{IVRPdfTitle.listCPT}</Text>
              <Text style={styles.value}>{pdfData?.listCPT}</Text>
            </View>
            <View style={[styles.half]} wrap={false}>
              <Text style={styles.label}>{IVRPdfTitle.surgeryDate}</Text>
              <Text style={styles.value}>{pdfData?.surgeryDate}</Text>
            </View>
          </View>

          <View style={styles.divider} />

          {/* Procedure Info */}
          <Text style={styles.sectionTitle}>Procedure Information</Text>

          <View style={styles.row}>
            <View style={[styles.half]} wrap={false}>
              <Text style={styles.label}>{IVRPdfTitle.procedureDate}</Text>
              <Text style={styles.value}>{pdfData?.procedureDate}</Text>
            </View>
            <View style={[styles.half]} wrap={false}>
              <Text style={styles.label}>{IVRPdfTitle.graftRequested}</Text>
              <Text style={styles.value}>{pdfData?.graftRequested}</Text>
            </View>

            <View style={[styles.full]} wrap={false}>
              <Text style={styles.label}>{IVRPdfTitle.woundLocation}</Text>
              <Text style={styles.value}>{pdfData?.woundLocation}</Text>
            </View>
          </View>

          {/* ✅ Wound Size */}
          <Text style={{ fontWeight: 600, fontSize: 9, paddingBottom: 2 }}>
            Wound Size
          </Text>

          <View style={styles.row}>
            <View style={[styles.third]} wrap={false}>
              <Text style={styles.label}>{IVRPdfTitle.length}</Text>
              <Text style={styles.value}>{pdfData?.length}</Text>
            </View>
            <View style={[styles.third]} wrap={false}>
              <Text style={styles.label}>{IVRPdfTitle.width}</Text>
              <Text style={styles.value}>{pdfData?.width}</Text>
            </View>
            <View style={[styles.third]} wrap={false}>
              <Text style={styles.label}>{IVRPdfTitle.total}</Text>
              <Text style={styles.value}>{pdfData?.total}</Text>
            </View>

            <View style={[styles.third]} wrap={false}>
              <Text style={styles.label}>{IVRPdfTitle.ICD10}</Text>
              <Text style={styles.value}>{pdfData?.ICD10}</Text>
            </View>
            <View style={[styles.third]} wrap={false}>
              <Text style={styles.label}>{IVRPdfTitle.CPT}</Text>
              <Text style={styles.value}>{pdfData?.CPT}</Text>
            </View>
            <View style={[styles.third]} wrap={false}>
              <Text style={styles.label}>{IVRPdfTitle.hcpcs}</Text>
              <Text style={styles.value}>{pdfData?.hcpcs}</Text>
            </View>
          </View>
        </View>
      </Page>
    </Document>
  );
}
