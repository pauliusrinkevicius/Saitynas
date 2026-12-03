const parsePositiveInteger = (value) => {
    const number = Number(value);

    if (!Number.isInteger(number) || number <= 0) {
        return null;
    }

    return number;
};

const isNonEmptyString = (value) => {
    return (
        typeof value === 'string' &&
        value.trim().length > 0
    );
};

module.exports = {
    parsePositiveInteger,
    isNonEmptyString
};