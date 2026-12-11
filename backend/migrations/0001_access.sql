CREATE TABLE access_event (
    id VARCHAR(128) PRIMARY KEY,
    name TEXT NOT NULL,
    venue TEXT NOT NULL,
    help TEXT NOT NULL,
    active BOOLEAN NOT NULL DEFAULT FALSE,
    access_expires_at BIGINT,
    safety_companion_enabled BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE access_roster_member (
    event_id VARCHAR(128) NOT NULL REFERENCES access_event (id),
    id VARCHAR(128) NOT NULL,
    verified_email VARCHAR(320),
    eligible BOOLEAN NOT NULL DEFAULT FALSE,
    PRIMARY KEY (event_id, id)
);

CREATE TABLE access_invite (
    credential_digest CHAR(64) PRIMARY KEY,
    event_id VARCHAR(128) NOT NULL,
    roster_member_id VARCHAR(128) NOT NULL,
    expires_at BIGINT NOT NULL,
    revoked_at BIGINT,
    last_link_at BIGINT,
    UNIQUE (event_id, credential_digest),
    FOREIGN KEY (event_id, roster_member_id)
        REFERENCES access_roster_member (event_id, id)
);

CREATE TABLE access_sign_in_link (
    credential_digest CHAR(64) PRIMARY KEY,
    invite_digest CHAR(64) NOT NULL REFERENCES access_invite (credential_digest),
    recipient_digest CHAR(64) NOT NULL,
    return_to VARCHAR(128) NOT NULL,
    expires_at BIGINT NOT NULL,
    consumed_at BIGINT
);

CREATE TABLE access_staff_assignment (
    event_id VARCHAR(128) NOT NULL REFERENCES access_event (id),
    issuer VARCHAR(512) NOT NULL,
    subject VARCHAR(255) NOT NULL,
    role VARCHAR(32) NOT NULL CHECK (
        role IN ('ticketing', 'lost_and_found', 'safety_desk', 'notice_publisher')
    ),
    PRIMARY KEY (event_id, issuer, subject, role)
);

CREATE TABLE access_session (
    credential_digest CHAR(64) PRIMARY KEY,
    event_id VARCHAR(128) NOT NULL REFERENCES access_event (id),
    invite_digest CHAR(64),
    staff_issuer VARCHAR(512),
    staff_subject VARCHAR(255),
    expires_at BIGINT NOT NULL,
    revoked_at BIGINT,
    FOREIGN KEY (event_id, invite_digest)
        REFERENCES access_invite (event_id, credential_digest),
    CHECK (
        (invite_digest IS NOT NULL AND staff_issuer IS NULL AND staff_subject IS NULL)
        OR (invite_digest IS NULL AND staff_issuer IS NOT NULL AND staff_subject IS NOT NULL)
    )
);
