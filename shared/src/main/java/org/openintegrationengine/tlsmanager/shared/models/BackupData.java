/*
 * SPDX-License-Identifier: MPL-2.0
 * Copyright (c) 2025 NovaMap Health Limited <https://novamap.health>
 */

package org.openintegrationengine.tlsmanager.shared.models;

import com.thoughtworks.xstream.annotations.XStreamAlias;
import lombok.Getter;
import lombok.Setter;

import java.io.Serializable;
import java.util.List;

@Getter
@Setter
@XStreamAlias("backupData")
public class BackupData implements Serializable {

    private int version = 1;
    private String exportedAt;
    private List<TrustedCertificate> trustedCertificates;
    private List<LocalCertificate> localCertificates;

    public BackupData() {
    }

    public BackupData(String exportedAt, List<TrustedCertificate> trustedCertificates, List<LocalCertificate> localCertificates) {
        this.exportedAt = exportedAt;
        this.trustedCertificates = trustedCertificates;
        this.localCertificates = localCertificates;
    }
}
