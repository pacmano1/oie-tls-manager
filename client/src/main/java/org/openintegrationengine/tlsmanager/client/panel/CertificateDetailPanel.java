/*
 * SPDX-License-Identifier: MPL-2.0
 * Copyright (c) 2025 NovaMap Health Limited <https://novamap.health>
 */

package org.openintegrationengine.tlsmanager.client.panel;

import com.mirth.connect.client.ui.UIConstants;
import net.miginfocom.swing.MigLayout;
import org.openintegrationengine.tlsmanager.shared.models.ConnectionTestResult;
import org.openintegrationengine.tlsmanager.shared.models.LocalCertificate;
import org.openintegrationengine.tlsmanager.shared.models.TrustedCertificate;

import javax.swing.JLabel;
import javax.swing.JPanel;
import javax.swing.JScrollPane;
import javax.swing.JTextArea;
import javax.swing.ScrollPaneConstants;
import javax.swing.border.TitledBorder;
import java.awt.BorderLayout;
import java.awt.Color;
import java.awt.Font;
import java.io.ByteArrayInputStream;
import java.nio.charset.StandardCharsets;
import java.security.cert.CertificateFactory;
import java.security.cert.X509Certificate;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Collection;
import java.util.Date;
import java.util.List;
import java.util.StringJoiner;

public class CertificateDetailPanel extends JPanel {

    private static final DateTimeFormatter DATE_FORMAT = DateTimeFormatter
        .ofPattern("yyyy-MM-dd HH:mm:ss z")
        .withZone(ZoneOffset.systemDefault());

    private static final Color VALID_COLOR = new Color(76, 174, 79);
    private static final Color INVALID_COLOR = new Color(179, 0, 0);

    private JLabel typeLabel;
    private JLabel typeValue;

    private JLabel subjectLabel;
    private JLabel subjectValue;

    private JLabel issuerLabel;
    private JLabel issuerValue;

    private JLabel validityLabel;
    private JLabel validityValue;

    private JLabel versionLabel;
    private JLabel versionValue;

    private JLabel serialLabel;
    private JLabel serialValue;

    private JLabel algorithmLabel;
    private JLabel algorithmValue;

    private JLabel keyUsageLabel;
    private JLabel keyUsageValue;

    private JLabel extKeyUsageLabel;
    private JLabel extKeyUsageValue;

    private JLabel basicConstraintsLabel;
    private JLabel basicConstraintsValue;

    private JLabel fingerprintLabel;
    private JTextArea fingerprintValue;

    private JLabel sanLabel;
    private JTextArea sanValue;
    private JScrollPane sanScrollPane;

    private JLabel privateKeyLabel;
    private JLabel privateKeyValue;

    private JLabel chainLabel;
    private JTextArea chainValue;
    private JScrollPane chainScrollPane;

    private JPanel contentPanel;
    private JScrollPane mainScrollPane;

    public CertificateDetailPanel() {
        initComponents();
        initLayout();
        clearDetails();
    }

    private void initComponents() {
        setBackground(UIConstants.BACKGROUND_COLOR);
        setBorder(new TitledBorder("Certificate Details"));

        contentPanel = new JPanel();
        contentPanel.setBackground(UIConstants.BACKGROUND_COLOR);

        typeLabel = new JLabel("Type:");
        typeLabel.setFont(typeLabel.getFont().deriveFont(Font.BOLD));
        typeValue = new JLabel();

        subjectLabel = new JLabel("Subject:");
        subjectLabel.setFont(subjectLabel.getFont().deriveFont(Font.BOLD));
        subjectValue = new JLabel();

        issuerLabel = new JLabel("Issuer:");
        issuerLabel.setFont(issuerLabel.getFont().deriveFont(Font.BOLD));
        issuerValue = new JLabel();

        validityLabel = new JLabel("Valid:");
        validityLabel.setFont(validityLabel.getFont().deriveFont(Font.BOLD));
        validityValue = new JLabel();

        versionLabel = new JLabel("Version:");
        versionLabel.setFont(versionLabel.getFont().deriveFont(Font.BOLD));
        versionValue = new JLabel();

        serialLabel = new JLabel("Serial:");
        serialLabel.setFont(serialLabel.getFont().deriveFont(Font.BOLD));
        serialValue = new JLabel();

        algorithmLabel = new JLabel("Algorithm:");
        algorithmLabel.setFont(algorithmLabel.getFont().deriveFont(Font.BOLD));
        algorithmValue = new JLabel();

        keyUsageLabel = new JLabel("Key Usage:");
        keyUsageLabel.setFont(keyUsageLabel.getFont().deriveFont(Font.BOLD));
        keyUsageValue = new JLabel();

        extKeyUsageLabel = new JLabel("Ext Key Usage:");
        extKeyUsageLabel.setFont(extKeyUsageLabel.getFont().deriveFont(Font.BOLD));
        extKeyUsageValue = new JLabel();

        basicConstraintsLabel = new JLabel("Basic Constraints:");
        basicConstraintsLabel.setFont(basicConstraintsLabel.getFont().deriveFont(Font.BOLD));
        basicConstraintsValue = new JLabel();

        fingerprintLabel = new JLabel("Fingerprint:");
        fingerprintLabel.setFont(fingerprintLabel.getFont().deriveFont(Font.BOLD));
        fingerprintValue = new JTextArea();
        fingerprintValue.setEditable(false);
        fingerprintValue.setLineWrap(true);
        fingerprintValue.setWrapStyleWord(true);
        fingerprintValue.setOpaque(false);
        fingerprintValue.setFont(new Font(Font.MONOSPACED, Font.PLAIN, 11));

        sanLabel = new JLabel("SANs:");
        sanLabel.setFont(sanLabel.getFont().deriveFont(Font.BOLD));
        sanValue = new JTextArea();
        sanValue.setEditable(false);
        sanValue.setLineWrap(true);
        sanValue.setWrapStyleWord(true);
        sanValue.setOpaque(false);
        sanValue.setRows(2);
        sanScrollPane = new JScrollPane(sanValue);
        sanScrollPane.setBorder(null);
        sanScrollPane.setOpaque(false);
        sanScrollPane.getViewport().setOpaque(false);

        privateKeyLabel = new JLabel("Private Key:");
        privateKeyLabel.setFont(privateKeyLabel.getFont().deriveFont(Font.BOLD));
        privateKeyValue = new JLabel();

        chainLabel = new JLabel("Chain:");
        chainLabel.setFont(chainLabel.getFont().deriveFont(Font.BOLD));
        chainValue = new JTextArea();
        chainValue.setEditable(false);
        chainValue.setLineWrap(true);
        chainValue.setWrapStyleWord(true);
        chainValue.setOpaque(false);
        chainValue.setRows(3);
        chainScrollPane = new JScrollPane(chainValue);
        chainScrollPane.setBorder(null);
        chainScrollPane.setOpaque(false);
        chainScrollPane.getViewport().setOpaque(false);
    }

    private void initLayout() {
        setLayout(new BorderLayout());

        contentPanel.setLayout(new MigLayout("insets 4, novisualpadding, hidemode 3, fillx", "[right][grow, fill]", ""));

        contentPanel.add(typeLabel);
        contentPanel.add(typeValue, "wrap");

        contentPanel.add(subjectLabel);
        contentPanel.add(subjectValue, "wrap");

        contentPanel.add(issuerLabel);
        contentPanel.add(issuerValue, "wrap");

        contentPanel.add(validityLabel);
        contentPanel.add(validityValue, "wrap");

        contentPanel.add(versionLabel);
        contentPanel.add(versionValue, "wrap");

        contentPanel.add(serialLabel);
        contentPanel.add(serialValue, "wrap");

        contentPanel.add(algorithmLabel);
        contentPanel.add(algorithmValue, "wrap");

        contentPanel.add(keyUsageLabel);
        contentPanel.add(keyUsageValue, "wrap");

        contentPanel.add(extKeyUsageLabel);
        contentPanel.add(extKeyUsageValue, "wrap");

        contentPanel.add(basicConstraintsLabel);
        contentPanel.add(basicConstraintsValue, "wrap");

        contentPanel.add(fingerprintLabel, "top");
        contentPanel.add(fingerprintValue, "wrap");

        contentPanel.add(sanLabel, "top");
        contentPanel.add(sanScrollPane, "h 40:60:80, wrap");

        contentPanel.add(privateKeyLabel);
        contentPanel.add(privateKeyValue, "wrap");

        contentPanel.add(chainLabel, "top");
        contentPanel.add(chainScrollPane, "h 50:70:100, wrap");

        mainScrollPane = new JScrollPane(contentPanel);
        mainScrollPane.setHorizontalScrollBarPolicy(ScrollPaneConstants.HORIZONTAL_SCROLLBAR_AS_NEEDED);
        mainScrollPane.setVerticalScrollBarPolicy(ScrollPaneConstants.VERTICAL_SCROLLBAR_AS_NEEDED);
        mainScrollPane.setBorder(null);
        mainScrollPane.getViewport().setBackground(UIConstants.BACKGROUND_COLOR);

        add(mainScrollPane, BorderLayout.CENTER);
    }

    public void clearDetails() {
        typeValue.setText("Select a certificate to view details");
        subjectValue.setText("");
        issuerValue.setText("");
        validityValue.setText("");
        validityValue.setForeground(null);
        versionValue.setText("");
        serialValue.setText("");
        algorithmValue.setText("");
        keyUsageValue.setText("");
        extKeyUsageValue.setText("");
        basicConstraintsValue.setText("");
        fingerprintValue.setText("");
        sanValue.setText("");
        privateKeyValue.setText("");
        chainValue.setText("");

        subjectLabel.setVisible(false);
        subjectValue.setVisible(false);
        issuerLabel.setVisible(false);
        issuerValue.setVisible(false);
        validityLabel.setVisible(false);
        validityValue.setVisible(false);
        versionLabel.setVisible(false);
        versionValue.setVisible(false);
        serialLabel.setVisible(false);
        serialValue.setVisible(false);
        algorithmLabel.setVisible(false);
        algorithmValue.setVisible(false);
        keyUsageLabel.setVisible(false);
        keyUsageValue.setVisible(false);
        extKeyUsageLabel.setVisible(false);
        extKeyUsageValue.setVisible(false);
        basicConstraintsLabel.setVisible(false);
        basicConstraintsValue.setVisible(false);
        fingerprintLabel.setVisible(false);
        fingerprintValue.setVisible(false);
        sanLabel.setVisible(false);
        sanScrollPane.setVisible(false);
        privateKeyLabel.setVisible(false);
        privateKeyValue.setVisible(false);
        chainLabel.setVisible(false);
        chainScrollPane.setVisible(false);
    }

    public void updateCertificate(TrustedCertificate trustedCertificate) {
        if (trustedCertificate == null || trustedCertificate.getCertificate() == null) {
            clearDetails();
            return;
        }

        try {
            var pemData = trustedCertificate.getCertificate();
            var certChain = parsePemCertificateChain(pemData);
            if (certChain != null && !certChain.isEmpty()) {
                boolean hasPrivateKey = trustedCertificate instanceof LocalCertificate
                    && ((LocalCertificate) trustedCertificate).getKey() != null;
                displayCertificate(certChain, hasPrivateKey);
            } else {
                clearDetails();
                typeValue.setText("Unable to parse certificate");
            }
        } catch (Exception e) {
            clearDetails();
            typeValue.setText("Error: " + e.getMessage());
        }
    }

    @SuppressWarnings("unchecked")
    private List<X509Certificate> parsePemCertificateChain(String pemData) {
        try {
            var cleanedPem = pemData.trim();
            var factory = CertificateFactory.getInstance("X.509");
            var inputStream = new ByteArrayInputStream(cleanedPem.getBytes(StandardCharsets.UTF_8));
            Collection<X509Certificate> certs = (Collection<X509Certificate>) (Collection<?>)
                factory.generateCertificates(inputStream);
            return new ArrayList<>(certs);
        } catch (Exception e) {
            return null;
        }
    }

    private void displayCertificate(List<X509Certificate> certChain, boolean hasPrivateKey) {
        // Get the end-entity certificate (first in chain)
        var x509 = certChain.get(0);

        // Show all standard labels
        typeLabel.setVisible(true);
        typeValue.setVisible(true);
        subjectLabel.setVisible(true);
        subjectValue.setVisible(true);
        issuerLabel.setVisible(true);
        issuerValue.setVisible(true);
        validityLabel.setVisible(true);
        validityValue.setVisible(true);
        versionLabel.setVisible(true);
        versionValue.setVisible(true);
        serialLabel.setVisible(true);
        serialValue.setVisible(true);
        algorithmLabel.setVisible(true);
        algorithmValue.setVisible(true);
        fingerprintLabel.setVisible(true);
        fingerprintValue.setVisible(true);

        // Certificate Type and Basic Constraints
        var certType = getCertificateType(x509);
        if (hasPrivateKey) {
            certType = certType + " (Client Certificate)";
        }
        typeValue.setText(certType);

        // Subject
        subjectValue.setText(x509.getSubjectX500Principal().toString());

        // Issuer
        issuerValue.setText(x509.getIssuerX500Principal().toString());

        // Validity
        var notBefore = x509.getNotBefore();
        var notAfter = x509.getNotAfter();
        var validityStatus = getValidityStatus(notBefore, notAfter);
        var validityText = "%s to %s [%s]".formatted(
            DATE_FORMAT.format(notBefore.toInstant()),
            DATE_FORMAT.format(notAfter.toInstant()),
            validityStatus
        );
        validityValue.setText(validityText);

        try {
            x509.checkValidity();
            validityValue.setForeground(VALID_COLOR);
        } catch (Exception e) {
            validityValue.setForeground(INVALID_COLOR);
        }

        // Version
        versionValue.setText("V" + x509.getVersion());

        // Serial Number
        var serialHex = x509.getSerialNumber().toString(16).toUpperCase();
        var formattedSerial = formatHexString(serialHex);
        serialValue.setText(formattedSerial);

        // Algorithm - include key type and size
        var keyAlgorithm = x509.getPublicKey().getAlgorithm();
        var keySize = ConnectionTestResult.getKeySize(x509);
        var keySizeStr = keySize > 0 ? " " + keySize + "-bit" : "";
        algorithmValue.setText(keyAlgorithm + keySizeStr + " / " + x509.getSigAlgName());

        // Key Usage
        var keyUsage = getKeyUsageString(x509);
        if (keyUsage != null && !keyUsage.isEmpty()) {
            keyUsageValue.setText(keyUsage);
            keyUsageLabel.setVisible(true);
            keyUsageValue.setVisible(true);
        } else {
            keyUsageLabel.setVisible(false);
            keyUsageValue.setVisible(false);
        }

        // Extended Key Usage
        var extKeyUsage = getExtendedKeyUsageString(x509);
        if (extKeyUsage != null && !extKeyUsage.isEmpty()) {
            extKeyUsageValue.setText(extKeyUsage);
            extKeyUsageLabel.setVisible(true);
            extKeyUsageValue.setVisible(true);
        } else {
            extKeyUsageLabel.setVisible(false);
            extKeyUsageValue.setVisible(false);
        }

        // Basic Constraints
        var basicConstraints = getBasicConstraintsString(x509);
        if (basicConstraints != null && !basicConstraints.isEmpty()) {
            basicConstraintsValue.setText(basicConstraints);
            basicConstraintsLabel.setVisible(true);
            basicConstraintsValue.setVisible(true);
        } else {
            basicConstraintsLabel.setVisible(false);
            basicConstraintsValue.setVisible(false);
        }

        // SHA-256 Fingerprint
        var fingerprint = ConnectionTestResult.getCertificateFingerprint(x509, "SHA-256");
        fingerprintValue.setText("SHA-256: " + fingerprint);

        // Subject Alternative Names
        var sanBuilder = new StringBuilder();
        try {
            var sans = x509.getSubjectAlternativeNames();
            if (sans != null && !sans.isEmpty()) {
                for (var san : sans) {
                    if (sanBuilder.length() > 0) {
                        sanBuilder.append("\n");
                    }
                    sanBuilder.append(san.get(1));
                }
            }
        } catch (Exception e) {
            // SANs might not be available
        }

        if (sanBuilder.length() > 0) {
            sanValue.setText(sanBuilder.toString());
            sanLabel.setVisible(true);
            sanScrollPane.setVisible(true);
        } else {
            sanLabel.setVisible(false);
            sanScrollPane.setVisible(false);
        }

        // Private Key indicator
        if (hasPrivateKey) {
            privateKeyValue.setText("Yes (included)");
            privateKeyValue.setForeground(VALID_COLOR);
            privateKeyLabel.setVisible(true);
            privateKeyValue.setVisible(true);
        } else {
            privateKeyLabel.setVisible(false);
            privateKeyValue.setVisible(false);
        }

        // Certificate Chain
        if (certChain.size() > 1) {
            var chainBuilder = new StringBuilder();
            for (int i = 0; i < certChain.size(); i++) {
                var cert = certChain.get(i);
                var cn = extractCN(cert.getSubjectX500Principal().toString());
                var issuerCn = extractCN(cert.getIssuerX500Principal().toString());

                if (i == 0) {
                    chainBuilder.append("→ ").append(cn).append(" (End-Entity)");
                } else if (cert.getSubjectX500Principal().equals(cert.getIssuerX500Principal())) {
                    chainBuilder.append("\n").append("  ".repeat(i)).append("→ ").append(cn).append(" (Root CA)");
                } else {
                    chainBuilder.append("\n").append("  ".repeat(i)).append("→ ").append(cn).append(" (Intermediate)");
                }
            }
            chainBuilder.append("\n\nChain length: ").append(certChain.size()).append(" certificate(s)");

            // Validate chain completeness
            var lastCert = certChain.get(certChain.size() - 1);
            if (lastCert.getSubjectX500Principal().equals(lastCert.getIssuerX500Principal())) {
                chainBuilder.append(" [Complete]");
            } else {
                chainBuilder.append(" [Incomplete - missing root]");
            }

            chainValue.setText(chainBuilder.toString());
            chainLabel.setVisible(true);
            chainScrollPane.setVisible(true);
        } else {
            chainLabel.setVisible(false);
            chainScrollPane.setVisible(false);
        }

        revalidate();
        repaint();
    }

    private String extractCN(String dn) {
        // Extract CN from distinguished name
        for (String part : dn.split(",")) {
            var trimmed = part.trim();
            if (trimmed.toUpperCase().startsWith("CN=")) {
                return trimmed.substring(3);
            }
        }
        return dn; // Return full DN if no CN found
    }

    private String getCertificateType(X509Certificate x509) {
        int basicConstraints = x509.getBasicConstraints();
        boolean isSelfSigned = x509.getSubjectX500Principal().equals(x509.getIssuerX500Principal());

        if (basicConstraints >= 0) {
            // CA certificate
            if (isSelfSigned) {
                return "Root CA";
            } else {
                return "Intermediate CA";
            }
        } else {
            // Not a CA
            if (isSelfSigned) {
                return "Self-Signed End-Entity";
            } else {
                return "End-Entity (Leaf)";
            }
        }
    }

    private String getBasicConstraintsString(X509Certificate x509) {
        int pathLen = x509.getBasicConstraints();
        if (pathLen >= 0) {
            if (pathLen == Integer.MAX_VALUE) {
                return "CA:TRUE";
            } else {
                return "CA:TRUE, pathLen:" + pathLen;
            }
        } else {
            // Check if extension exists but CA:FALSE
            if (x509.getExtensionValue("2.5.29.19") != null) {
                return "CA:FALSE";
            }
            return null;
        }
    }

    private String getKeyUsageString(X509Certificate x509) {
        boolean[] keyUsage = x509.getKeyUsage();
        if (keyUsage == null) {
            return null;
        }

        String[] usageNames = {
            "digitalSignature",
            "nonRepudiation",
            "keyEncipherment",
            "dataEncipherment",
            "keyAgreement",
            "keyCertSign",
            "cRLSign",
            "encipherOnly",
            "decipherOnly"
        };

        var joiner = new StringJoiner(", ");
        for (int i = 0; i < keyUsage.length && i < usageNames.length; i++) {
            if (keyUsage[i]) {
                joiner.add(usageNames[i]);
            }
        }
        return joiner.toString();
    }

    private String getExtendedKeyUsageString(X509Certificate x509) {
        try {
            var extKeyUsage = x509.getExtendedKeyUsage();
            if (extKeyUsage == null || extKeyUsage.isEmpty()) {
                return null;
            }

            var joiner = new StringJoiner(", ");
            for (var oid : extKeyUsage) {
                joiner.add(getExtKeyUsageName(oid));
            }
            return joiner.toString();
        } catch (Exception e) {
            return null;
        }
    }

    private String getExtKeyUsageName(String oid) {
        return switch (oid) {
            case "1.3.6.1.5.5.7.3.1" -> "serverAuth";
            case "1.3.6.1.5.5.7.3.2" -> "clientAuth";
            case "1.3.6.1.5.5.7.3.3" -> "codeSigning";
            case "1.3.6.1.5.5.7.3.4" -> "emailProtection";
            case "1.3.6.1.5.5.7.3.8" -> "timeStamping";
            case "1.3.6.1.5.5.7.3.9" -> "OCSPSigning";
            case "2.5.29.37.0" -> "anyExtendedKeyUsage";
            default -> oid;
        };
    }

    private String getValidityStatus(Date notBefore, Date notAfter) {
        var now = new Date();
        if (now.before(notBefore)) {
            return "NOT YET VALID";
        } else if (now.after(notAfter)) {
            return "EXPIRED";
        } else {
            return "VALID";
        }
    }

    private String formatHexString(String hex) {
        if (hex == null || hex.length() <= 2) {
            return hex;
        }

        // Add colons every 2 characters
        var sb = new StringBuilder();
        for (int i = 0; i < hex.length(); i += 2) {
            if (sb.length() > 0) {
                sb.append(":");
            }
            sb.append(hex, i, Math.min(i + 2, hex.length()));
        }
        return sb.toString();
    }
}
